import { redirect } from 'next/navigation'
import { stripe } from '../../../lib/stripe'
import { checkoutVerify } from '@/lib/actions/payments'

export default async function CheckoutSuccessPage({ searchParams }:{searchParams :Promise<{session_id?:string}>}) {
  const { session_id } = await searchParams

  if (!session_id?.startsWith('cs_'))
    redirect('/')

  const session = await stripe.checkout.sessions
    .retrieve(session_id, {
      expand: ['line_items', 'payment_intent']
    })
    .catch(() => null)

  if (!session)
    redirect('/')

  const { status, customer_email, payment_status } = session

  if (status !== 'complete' || payment_status !== 'paid')
    redirect('/')

  const verification = await checkoutVerify(session_id)

  if (!verification.success)
    console.error(`[checkout/success] verify failed for ${session_id}: ${verification.message}`)

  return (
    <section id="success">
      <p>
        We appreciate your business! A confirmation email will be sent to{' '}
        {customer_email ?? 'your inbox'}. If you have any questions, please email{' '}
        <a href="mailto:orders@example.com">orders@example.com</a>.
      </p>
    </section>
  )
}
