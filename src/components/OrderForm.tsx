import { zodResolver } from '@hookform/resolvers/zod'
import { addDays } from 'date-fns'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { useGetCountersQuery } from '../api/prasadamApi'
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
  const [isChecked, setIsChecked] = useState(false)
  const countersQuery = useGetCountersQuery(templeId)
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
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

  return (
    <form noValidate onSubmit={handleSubmit(() => setIsChecked(true))} className="grid gap-4">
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
        <StatusMessage message="We could not load the counters." onRetry={countersQuery.refetch} />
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
        className="min-h-11 cursor-pointer rounded-md bg-primary px-5 font-medium text-white hover:bg-primary-dark"
      >
        Check details
      </button>
      {isChecked && isValid && (
        <p role="status" className="text-success">
          Your details are complete. No order has been placed: ordering is not available yet.
        </p>
      )}
    </form>
  )
}
