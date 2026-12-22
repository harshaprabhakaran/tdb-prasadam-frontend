import { zodResolver } from '@hookform/resolvers/zod'
import { nanoid } from '@reduxjs/toolkit'
import { addDays } from 'date-fns'
import { useRef, type SubmitEvent } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import type { z } from 'zod'
import { useGetCountersQuery, usePlaceOrder } from '../api/prasadamApi'
import { cartCleared, selectCart } from '../store/cartSlice'
import { useAppDispatch, useAppSelector } from '../store/store'
import { toDateValue } from '../utils/format'
import { MAX_DAYS_AHEAD, orderSchema } from '../utils/orderSchema'
import FormField from './FormField'
import StatusMessage from './StatusMessage'

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-md border border-muted bg-surface px-3 aria-invalid:border-danger'

type OrderFormProps = {
  templeId: string
}

export default function OrderForm({ templeId }: OrderFormProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { lines } = useAppSelector(selectCart)
  const { placeOrder, isPlacing, error: orderError } = usePlaceOrder()
  const lastAttempt = useRef({ contents: '', requestId: '' })
  const countersQuery = useGetCountersQuery(templeId)
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: { devoteeName: '', phone: '', counterId: '', collectionDate: '' },
  })

  function fieldProps(name: keyof z.input<typeof orderSchema>) {
    return {
      id: name,
      className: fieldClass,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] && `${name}-error`,
      ...register(name),
    }
  }

  async function submitOrder(details: z.output<typeof orderSchema>) {
    const order = {
      ...details,
      templeId,
      lines: lines.map(({ itemId, quantity }) => ({ itemId, quantity })),
    }
    const contents = JSON.stringify(order)
    if (lastAttempt.current.contents !== contents) {
      lastAttempt.current = { contents, requestId: nanoid() }
    }

    const { data } = await placeOrder({ ...order, requestId: lastAttempt.current.requestId })
    if (!data) return

    const { id, templeName, counterName, collectionDate, lines: orderLines, total } = data
    navigate('/confirmation', {
      replace: true,
      state: { id, templeName, counterName, collectionDate, lines: orderLines, total },
    })
    dispatch(cartCleared())
  }

  const isBusy = isSubmitting || isPlacing

  function submitOnce(event: SubmitEvent) {
    if (isBusy) event.preventDefault()
    else void handleSubmit(submitOrder)(event)
  }

  function retryCounters() {
    setFocus('counterId')
    void countersQuery.refetch()
  }

  return (
    <form noValidate onSubmit={submitOnce} className="grid gap-4">
      <FormField id="devoteeName" label="Name" error={errors.devoteeName?.message}>
        <input type="text" autoComplete="name" {...fieldProps('devoteeName')} />
      </FormField>

      <FormField id="phone" label="Phone number" error={errors.phone?.message}>
        <input type="tel" autoComplete="tel" {...fieldProps('phone')} />
      </FormField>

      <FormField id="counterId" label="Collection counter" error={errors.counterId?.message}>
        <select {...fieldProps('counterId')}>
          <option value="">{countersQuery.isLoading ? 'Loading counters…' : 'Choose a counter'}</option>
          {countersQuery.data?.map((counter) => (
            <option key={counter.id} value={counter.id}>
              {counter.name}
            </option>
          ))}
        </select>
      </FormField>
      {countersQuery.isError && (
        <StatusMessage message="We could not load the counters." onRetry={retryCounters} />
      )}

      <FormField id="collectionDate" label="Collection date" error={errors.collectionDate?.message}>
        <input
          type="date"
          min={toDateValue(new Date())}
          max={toDateValue(addDays(new Date(), MAX_DAYS_AHEAD))}
          {...fieldProps('collectionDate')}
        />
      </FormField>

      <button
        type="submit"
        aria-disabled={isBusy}
        className="min-h-11 cursor-pointer rounded-md bg-primary px-5 font-medium text-white hover:bg-primary-dark aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      >
        {isBusy ? 'Placing order…' : 'Place order'}
      </button>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-danger">
          Some details need to be corrected.
        </p>
      )}
      {orderError && (
        <p role="alert" className="text-danger">
          We could not place your order. {orderError.message} Your cart is still here.
        </p>
      )}
    </form>
  )
}
