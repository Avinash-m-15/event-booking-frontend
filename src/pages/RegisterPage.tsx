import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterFormData } from '@/schemas/authSchema'
import { registerUser, getCurrentUser } from '@/api/authApi'
import { useAuthStore } from '@/store/authStore'
import { useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { User, Mail, Lock, Eye, EyeOff, CheckCircle2, Ticket, Search, ShieldCheck } from 'lucide-react'

const inputClass =
  'w-full px-4 py-3 pl-11 rounded-xl border border-input bg-background text-sm font-medium text-foreground ' +
  'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm'

const steps = [
  { icon: ShieldCheck, label: 'Create secure account' },
  { icon: Search, label: 'Discover amazing events' },
  { icon: Ticket, label: 'Book & attend seamlessly' },
]

function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: '', color: 'bg-muted' }
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  const map = [
    { label: '', color: 'bg-muted' },
    { label: 'Weak', color: 'bg-red-500' },
    { label: 'Fair', color: 'bg-amber-500' },
    { label: 'Good', color: 'bg-emerald-400' },
    { label: 'Strong', color: 'bg-emerald-600' },
  ]
  return { score, ...map[score] }
}

function RegisterPage() {
  const { login } = useAuthStore()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const response = await registerUser({
        username: data.username,
        email: data.email,
        password: data.password,
      })
      login(response.token, { id: 0, username: data.username, email: data.email })
      const user = await getCurrentUser()
      useAuthStore.getState().setUser(user)
      toast.success('Account created successfully!')
      navigate('/')
    } catch {
      toast.error('Registration failed. Email may already be in use.')
    }
  }

  const strength = getPasswordStrength(passwordValue)

  return (
    <div className="min-h-screen bg-background flex">

      {/* ── Left panel — branding ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-muted/30 flex-col justify-between p-12 border-r border-border relative overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group mb-16 inline-flex">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/20 rounded-xl rotate-6 group-hover:rotate-12 transition-transform duration-300" />
              <div className="absolute inset-0 bg-primary rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-[13px] tracking-tight">EB</span>
              </div>
            </div>
            <span className="font-bold text-foreground text-xl tracking-tight">EventBook</span>
          </Link>

          <h2 className="text-4xl lg:text-5xl font-extrabold text-foreground leading-[1.1] mb-6 tracking-tight max-w-md">
            Join thousands of<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">event-goers today.</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-12 font-medium max-w-md leading-relaxed">
            Get started in seconds. No credit card required. Experience events like never before.
          </p>

          {/* Steps */}
          <div className="space-y-6">
            {steps.map((step, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-background border border-border/50 shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  <step.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-foreground">{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[13px] font-medium text-muted-foreground relative z-10">
          © {new Date().getFullYear()} EventBook. All rights reserved.
        </p>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/20 rounded-xl rotate-6" />
              <div className="absolute inset-0 bg-primary rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-[13px] tracking-tight">EB</span>
              </div>
            </div>
            <span className="font-bold text-foreground text-xl tracking-tight">EventBook</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Create your account</h1>
            <p className="text-muted-foreground text-sm mt-2 font-medium">Free forever. No credit card needed.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">

            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-bold text-foreground">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('username')}
                  type="text"
                  placeholder="johndoe"
                  className={inputClass}
                  autoComplete="username"
                />
              </div>
              {errors.username && <p className="text-destructive text-xs font-semibold mt-1">{errors.username.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-bold text-foreground">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className={inputClass}
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-destructive text-xs font-semibold mt-1">{errors.email.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-bold text-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={inputClass + ' pr-11'}
                  autoComplete="new-password"
                  onChange={(e) => setPasswordValue(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              
              {/* Modern Password strength bar */}
              {passwordValue && (
                <div className="mt-1 animate-in fade-in duration-300">
                  <div className="flex gap-1.5 h-1.5 w-full">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-full flex-1 rounded-full transition-colors duration-500 ${
                          i <= strength.score ? strength.color : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>
                  {strength.label && (
                    <div className="flex items-center gap-1.5 mt-2 text-xs font-bold" style={{ color: strength.color === 'bg-red-500' ? '#ef4444' : strength.color === 'bg-amber-500' ? '#f59e0b' : '#10b981' }}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {strength.label} Password
                    </div>
                  )}
                </div>
              )}
              {errors.password && <p className="text-destructive text-xs font-semibold mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-bold text-foreground">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('confirmPassword')}
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={inputClass + ' pr-11'}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(p => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-destructive text-xs font-semibold mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full rounded-xl py-6 mt-2 font-bold text-base shadow-soft">
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>

          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Already have an account?</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full rounded-xl py-6 font-bold text-base"
            onClick={() => navigate('/login')}
          >
            Sign in instead
          </Button>

        </div>
      </div>
    </div>
  )
}

export default RegisterPage