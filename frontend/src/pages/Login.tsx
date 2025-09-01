import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { AuthCard } from '@/components/ui/AuthCard';
import { FancyInput } from '@/components/ui/FancyInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

interface FormData {
  email: string;
  password: string;
  humanVerification: boolean;
}

interface FormErrors {
  [key: string]: string;
}

export default function Login() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    humanVerification: false,
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (!formData.humanVerification) {
      newErrors.humanVerification = 'Human verification is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const success = await login(formData.email, formData.password);
    
    if (success) {
      navigate(from, { replace: true });
    }
  };

  const handleInputChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const isFormValid = 
    formData.email &&
    formData.password &&
    formData.humanVerification &&
    Object.keys(errors).length === 0;

  return (
    <AuthCard 
      title="Welcome Back" 
      subtitle="Sign in to your AI Stock Agent account"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <FancyInput
          id="email"
          label="Email Address"
          type="email"
          icon={Mail}
          value={formData.email}
          onChange={handleInputChange('email')}
          error={errors.email}
          placeholder="john@example.com"
          autoComplete="email"
          autoFocus
        />

        <div className="relative">
          <FancyInput
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            icon={Lock}
            value={formData.password}
            onChange={handleInputChange('password')}
            error={errors.password}
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-9 text-muted-foreground hover:text-foreground focus-ring rounded"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex items-start space-x-3">
          <Checkbox
            id="humanVerification"
            checked={formData.humanVerification}
            onCheckedChange={(checked) => 
              setFormData(prev => ({ ...prev, humanVerification: !!checked }))
            }
            className="mt-1"
            aria-describedby={errors.humanVerification ? "humanVerification-error" : undefined}
          />
          <div className="space-y-1">
            <Label htmlFor="humanVerification" className="text-sm leading-relaxed cursor-pointer">
              I am not a robot (Human Verification)
            </Label>
            {errors.humanVerification && (
              <p id="humanVerification-error" className="text-sm text-danger" role="alert">
                {errors.humanVerification}
              </p>
            )}
          </div>
        </div>

        <GradientButton
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          loading={isLoading}
          disabled={!isFormValid || isLoading}
        >
          Sign In
        </GradientButton>

        <div className="space-y-4">
          <div className="text-center">
            <Link 
              to="/forgot-password" 
              className="text-sm text-primary hover:text-primary-glow underline"
            >
              Forgot your password?
            </Link>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link 
                to="/signup" 
                className="text-primary hover:text-primary-glow underline font-medium"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </form>
    </AuthCard>
  );
}