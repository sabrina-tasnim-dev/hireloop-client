"use client"

import Link from "next/link"
import { useState } from "react"
import {
  ArrowLeftIcon,
  CheckIcon,
  CreditCardIcon,
  LockIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Currency = "BDT" | "USD"

const CURRENCIES: Record<Currency, { label: string; amount: string; total: string }> = {
  BDT: { label: "BDT 2,553.33", amount: "BDT 2,553.33", total: "BDT 2,553.33" },
  USD: { label: "$20.00", amount: "$20.00", total: "$20.00" },
}

const COUNTRIES = [
  "Bangladesh",
  "India",
  "Indonesia",
  "Malaysia",
  "Pakistan",
  "Philippines",
  "Singapore",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
]

const formatCardNumber = (value: string) =>
  value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim()

const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

const fieldClassName =
  "h-9 rounded-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 md:text-sm"

const fieldLabelClassName =
  "block text-[11px] font-medium tracking-wider text-muted-foreground uppercase"

export default  function PaymentClient() {

 

  const [currency, setCurrency] = useState<Currency>("BDT")
  const [email, setEmail] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [cardholderName, setCardholderName] = useState("")
  const [country, setCountry] = useState("Bangladesh")
  const [saveInfo, setSaveInfo] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border/60 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="Back to home"
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
        </Link>
        <span className="text-sm font-semibold tracking-tight">Hireloop</span>
        <span className="rounded-md border border-border/70 px-2 py-1 text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
          Sandbox
        </span>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <section className="h-fit rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
            <p className="text-[11px] font-medium tracking-widest text-muted-foreground uppercase">
              Choose a currency
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {(Object.keys(CURRENCIES) as Currency[]).map((code) => {
                const selected = currency === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      selected
                        ? "border-foreground bg-muted/50 text-foreground"
                        : "border-border/60 text-muted-foreground hover:border-border"
                    }`}
                  >
                    {CURRENCIES[code].label}
                    <span className="mt-0.5 block text-[11px] font-normal text-muted-foreground">
                      {code === "BDT" ? "Local currency" : "US dollar"}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-8 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Hireloop Pro Plan</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Access to all features
                </p>
              </div>
              <p className="text-sm font-semibold whitespace-nowrap">
                {CURRENCIES[currency].amount}
              </p>
            </div>

            <div className="mt-5 border-t border-border/60 pt-4 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subscription</span>
                <span>{CURRENCIES[currency].amount}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-muted-foreground">
                <span>Taxes</span>
                <span>Included</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4 font-semibold text-foreground">
                <span>Total due today</span>
                <span>{CURRENCIES[currency].total}</span>
              </div>
            </div>

            <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0" />
              You will be redirected to Stripe&apos;s secure checkout page to
              complete your payment.
            </p>
          </section>

          <section className="rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
            <form action="/api/checkout_sessions" method="POST" className="flex flex-col gap-6">
              <div>
                <h2 className="text-sm font-semibold">Contact information</h2>
                <Input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="email@example.com"
                  aria-label="Email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-3"
                />
              </div>

              <div>
                <h2 className="text-sm font-semibold">Payment method</h2>
                <div className="mt-3 overflow-hidden rounded-xl border border-border/70">
                  <div className="flex items-center gap-2 bg-muted/30 px-3 py-2.5 text-sm font-medium">
                    <CreditCardIcon className="size-4 text-muted-foreground" />
                    Card
                    <span className="ml-auto flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <CheckIcon className="size-3" />
                    </span>
                  </div>

                  <div className="divide-y divide-border/70">
                    <div className="px-3 py-2.5">
                      <label htmlFor="card-number" className={fieldLabelClassName}>
                        Card information
                      </label>
                      <Input
                        id="card-number"
                        required
                        inputMode="numeric"
                        autoComplete="cc-number"
                        placeholder="1234 1234 1234 1234"
                        value={cardNumber}
                        onChange={(event) =>
                          setCardNumber(formatCardNumber(event.target.value))
                        }
                        className={`mt-1.5 ${fieldClassName}`}
                      />
                    </div>
                    <div className="grid grid-cols-2">
                      <div className="border-r border-border/70 px-3 py-2.5">
                        <Input
                          required
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          aria-label="Expiration date"
                          placeholder="MM / YY"
                          value={expiry}
                          onChange={(event) =>
                            setExpiry(formatExpiry(event.target.value))
                          }
                          className={fieldClassName}
                        />
                      </div>
                      <div className="px-3 py-2.5">
                        <Input
                          required
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          aria-label="CVC"
                          placeholder="CVC"
                          value={cvc}
                          onChange={(event) =>
                            setCvc(
                              event.target.value.replace(/\D/g, "").slice(0, 4)
                            )
                          }
                          className={fieldClassName}
                        />
                      </div>
                    </div>
                    <div className="px-3 py-2.5">
                      <label htmlFor="cardholder-name" className={fieldLabelClassName}>
                        Cardholder name
                      </label>
                      <Input
                        id="cardholder-name"
                        required
                        autoComplete="cc-name"
                        placeholder="Name on card"
                        value={cardholderName}
                        onChange={(event) => setCardholderName(event.target.value)}
                        className={`mt-1.5 ${fieldClassName}`}
                      />
                    </div>
                    <div className="px-3 py-2.5">
                      <p className={fieldLabelClassName}>Country or region</p>
                      <Select
                        value={country}
                        onValueChange={(value) => setCountry(value ?? "Bangladesh")}
                      >
                        <SelectTrigger
                          aria-label="Country or region"
                          className={`mt-1 w-full ${fieldClassName}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COUNTRIES.map((name) => (
                            <SelectItem key={name} value={name}>
                              {name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="save-info"
                  checked={saveInfo}
                  onCheckedChange={(checked) => setSaveInfo(checked === true)}
                  className="mt-0.5"
                />
                <div>
                  <Label htmlFor="save-info" className="cursor-pointer">
                    Save my information for faster checkout
                  </Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Pay securely on this site and everywhere else on the web.
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                className="h-11 w-full rounded-xl bg-[#0570de] text-sm text-white hover:bg-[#0464c5]"
              >
                {/* Pay {CURRENCIES[currency].total} */}
                Checkout {CURRENCIES[currency].total}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <LockIcon className="size-3" />
                Secured by Stripe
              </p>
            </form>
          </section>
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-border/60 px-4 py-4 text-xs text-muted-foreground sm:px-6">
        <span>Powered by Stripe</span>
        <span>Terms</span>
        <span>Privacy</span>
      </footer>
    </div>
  )
}
