import type { Metadata } from "next"
import PaymentClient from "./payment-client"

// import { PaymentClient } from "./payment-client"

export const metadata: Metadata = {
  title: "Checkout | Hireloop",
  description: "Complete payment for your Hireloop Pro subscription.",
}

export default async function PaymentPage({searchParams}:{searchParams:Promise<{plan?:string, canceled?:string}>}) {
     const { canceled } = await searchParams
    
      if (canceled) {
        console.log(
          'Order canceled -- continue to shop around and check out when you\'re ready.'
        )
      }
  return <PaymentClient />
}
