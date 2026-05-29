import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { 
  loginSchema, forgotPasswordSchema, resetPasswordSchema, 
  type LoginFormData, type ForgotPasswordData, type ResetPasswordData 
} from '@/schemas/authSchema'
import { loginUser, getCurrentUser, forgotPassword, resetPassword } from '@/api/authApi'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { 
  Ticket, Zap, Smartphone, RefreshCcw, Mail, Lock, 
  Eye, EyeOff, ArrowLeft, KeyRound, Mailbox
} from 'lucide-react'

const inputClass =
  'w-full px-4 py-3 pl-11 rounded-xl border border-input bg-background text-sm font-medium text-foreground ' +
  'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm'

const features = [
  { icon: Ticket, text: 'Browse hundreds of live events' },
  { icon: Zap, text: 'Instant booking confirmation' },
  { icon: Smartphone, text: 'QR ticket on your phone' },
  { icon: RefreshCcw, text: 'Easy cancellations & refunds' },
]

function LoginPage() {
  const { login } = useAuthStore()
  const navigate = useNavigate()
  
  const [view, setView] = useState<'login' | 'forgot' | 'reset'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [savedEmail, setSavedEmail] = useState('')

  const { register: regLogin, handleSubmit: handleLogin, formState: { errors: errLogin, isSubmitting: isSubLogin } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const { register: regForgot, handleSubmit: handleForgot, formState: { errors: errForgot, isSubmitting: isSubForgot } } = useForm<ForgotPasswordData>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const { register: regReset, handleSubmit: handleReset, formState: { errors: errReset, isSubmitting: isSubReset } } = useForm<ResetPasswordData>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const onLoginSubmit = async (data: LoginFormData) => {
    try {
      const response = await loginUser(data.email, data.password)
      login(response.token, { id: 0, username: '', email: data.email })
      const user = await getCurrentUser()
      useAuthStore.getState().setUser(user)
      toast.success('Welcome back!')
      navigate('/')
    } catch {
      toast.error('Invalid email or password.')
    }
  }

  const onForgotSubmit = async (data: ForgotPasswordData) => {
    try {
      await forgotPassword(data.email)
      setSavedEmail(data.email)
      toast.success('If an account exists, an OTP has been sent.')
      setView('reset')
    } catch {
      setView('reset') 
      toast.success('If an account exists, an OTP has been sent.')
    }
  }

  const onResetSubmit = async (data: ResetPasswordData) => {
    try {
      await resetPassword(data.token, data.newPassword)
      toast.success('Password successfully reset! You can now log in.')
      setView('login')
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Invalid or expired token.')
    }
  }

  return (
    <div className="min-h-screen bg-background flex">

      {/* ── Left panel — branding ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-muted/30 flex-col justify-between p-12 border-r border-border relative overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 shrink-0 group mb-16">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/20 rounded-xl rotate-6 group-hover:rotate-12 transition-transform duration-300" />
              <div className="absolute inset-0 bg-primary rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-[13px] tracking-tight">EB</span>
              </div>
            </div>
            <span className="font-bold text-foreground text-xl tracking-tight">EventBook</span>
          </div>

          <h2 className="text-4xl lg:text-5xl font-extrabold text-foreground leading-[1.1] mb-6 tracking-tight max-w-md">
            Your next great<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">experience awaits.</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-12 font-medium max-w-md leading-relaxed">
            Discover, book, and attend events that matter — all in one seamlessly designed platform.
          </p>
          
          <div className="space-y-5">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-background border border-border/50 shadow-sm flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                  <f.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-foreground">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[13px] font-medium text-muted-foreground relative z-10">
          © {new Date().getFullYear()} EventBook. All rights reserved.
        </p>
      </div>

      {/* ── Right panel — forms ── */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        
        {view !== 'login' && (
           <button 
             onClick={() => setView('login')}
             className="absolute top-8 left-8 text-sm font-semibold text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors"
           >
             <ArrowLeft className="w-4 h-4" /> Back to login
           </button>
        )}

        <div className="w-full max-w-md">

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

          {/* ── VIEW 1: STANDARD LOGIN ── */}
          {view === 'login' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Welcome back</h1>
                <p className="text-muted-foreground text-sm mt-2 font-medium">Sign in to your account to continue</p>
              </div>

              <form onSubmit={handleLogin(onLoginSubmit)} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-bold text-foreground">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input {...regLogin('email')} type="email" placeholder="you@example.com" className={inputClass} autoComplete="email" />
                  </div>
                  {errLogin.email && <p className="text-destructive text-xs font-semibold mt-1">{errLogin.email.message}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[13px] font-bold text-foreground">Password</label>
                    <button type="button" onClick={() => setView('forgot')} className="text-xs text-primary hover:text-primary/80 font-bold transition-colors">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input {...regLogin('password')} type={showPassword ? 'text' : 'password'} placeholder="••••••••" className={inputClass + ' pr-11'} autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errLogin.password && <p className="text-destructive text-xs font-semibold mt-1">{errLogin.password.message}</p>}
                </div>

                <Button type="submit" disabled={isSubLogin} className="w-full rounded-xl py-6 mt-2 font-bold text-base shadow-soft">
                  {isSubLogin ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center"><span className="bg-background px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Or</span></div>
              </div>

              <Button variant="outline" className="w-full rounded-xl py-6 font-bold text-base" onClick={() => navigate('/register')}>
                Create a free account
              </Button>
            </div>
          )}

          {/* ── VIEW 2: REQUEST OTP ── */}
          {view === 'forgot' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
               <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Reset Password</h1>
                <p className="text-muted-foreground text-sm mt-2 font-medium leading-relaxed">
                  Enter your email address and we'll send you a 6-digit OTP to reset your password.
                </p>
              </div>

              <form onSubmit={handleForgot(onForgotSubmit)} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-bold text-foreground">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input {...regForgot('email')} type="email" placeholder="you@example.com" className={inputClass} />
                  </div>
                  {errForgot.email && <p className="text-destructive text-xs font-semibold mt-1">{errForgot.email.message}</p>}
                </div>

                <Button type="submit" disabled={isSubForgot} className="w-full rounded-xl py-6 mt-4 font-bold text-base shadow-soft">
                  {isSubForgot ? 'Sending email...' : 'Send Reset OTP'}
                </Button>
              </form>
            </div>
          )}

          {/* ── VIEW 3: ENTER OTP & NEW PASSWORD ── */}
          {view === 'reset' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
               <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <Mailbox className="w-6 h-6" />
                </div>
                <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Check your email</h1>
                <p className="text-muted-foreground text-sm mt-2 font-medium leading-relaxed">
                  We sent an OTP to <span className="font-bold text-foreground">{savedEmail || 'your email'}</span>.
                </p>
              </div>

              <form onSubmit={handleReset(onResetSubmit)} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-bold text-foreground">6-Digit OTP</label>
                  <input {...regReset('token')} type="text" placeholder="123456" maxLength={6} className="w-full px-4 py-3 rounded-xl border border-input bg-background font-mono text-center text-2xl tracking-[0.5em] font-bold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-sm" />
                  {errReset.token && <p className="text-destructive text-xs font-semibold mt-1 text-center">{errReset.token.message}</p>}
                </div>

                <div className="flex flex-col gap-2 mt-2">
                  <label className="text-[13px] font-bold text-foreground">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input {...regReset('newPassword')} type={showPassword ? 'text' : 'password'} placeholder="••••••••" className={inputClass + ' pr-11'} />
                    <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errReset.newPassword && <p className="text-destructive text-xs font-semibold mt-1">{errReset.newPassword.message}</p>}
                </div>

                <Button type="submit" disabled={isSubReset} className="w-full rounded-xl py-6 mt-4 font-bold text-base shadow-soft">
                  {isSubReset ? 'Resetting...' : 'Confirm New Password'}
                </Button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default LoginPage