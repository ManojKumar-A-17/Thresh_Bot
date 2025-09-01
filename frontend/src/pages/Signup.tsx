import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { AuthCard } from '@/components/ui/AuthCard';
import { FancyInput } from '@/components/ui/FancyInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { PasswordStrengthMeter } from '@/components/ui/PasswordStrengthMeter';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard, 
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface FormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  aadharNo: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
  humanVerification: boolean;
}

interface FormErrors {
  [key: string]: string;
}

export default function Signup() {
  const { signup, isLoading } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    aadharNo: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
    humanVerification: false,
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Basic validations
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number is invalid';
    }
    
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    
    if (!formData.aadharNo.trim()) {
      newErrors.aadharNo = 'Aadhar number is required';
    } else if (!/^\d{12}$/.test(formData.aadharNo.replace(/\s/g, ''))) {
      newErrors.aadharNo = 'Aadhar number must be 12 digits';
    }

    // Password validations
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordRequirements = [
        { test: (p: string) => p.length >= 6, message: 'At least 6 characters' },
        { test: (p: string) => /[A-Z]/.test(p), message: 'One uppercase letter' },
        { test: (p: string) => /[a-z]/.test(p), message: 'One lowercase letter' },
        { test: (p: string) => /\d/.test(p), message: 'One number' },
        { test: (p: string) => /[^A-Za-z0-9]/.test(p), message: 'One special character' },
      ];

      const unmetRequirements = passwordRequirements
        .filter(req => !req.test(formData.password))
        .map(req => req.message);

      if (unmetRequirements.length > 0) {
        newErrors.password = `Password must have: ${unmetRequirements.join(', ')}`;
      }
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Checkbox validations
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the terms and conditions';
    }
    
    if (!formData.humanVerification) {
      newErrors.humanVerification = 'Human verification is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors below and try again.",
        variant: "destructive",
      });
      return;
    }

    const success = await signup({
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      aadharNo: formData.aadharNo,
      password: formData.password,
    });

    if (success) {
      navigate('/dashboard');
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
    formData.firstName &&
    formData.lastName &&
    formData.email &&
    formData.phone &&
    formData.address &&
    formData.aadharNo &&
    formData.password &&
    formData.confirmPassword &&
    formData.agreeTerms &&
    formData.humanVerification &&
    Object.keys(errors).length === 0;

  return (
    <AuthCard 
      title="Create Account" 
      subtitle="Join thousands of smart investors"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FancyInput
            id="firstName"
            label="First Name"
            icon={User}
            value={formData.firstName}
            onChange={handleInputChange('firstName')}
            error={errors.firstName}
            placeholder="John"
            autoComplete="given-name"
          />
          
          <FancyInput
            id="lastName"
            label="Last Name"
            icon={User}
            value={formData.lastName}
            onChange={handleInputChange('lastName')}
            error={errors.lastName}
            placeholder="Doe"
            autoComplete="family-name"
          />
        </div>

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
        />

        <FancyInput
          id="phone"
          label="Phone Number"
          type="tel"
          icon={Phone}
          value={formData.phone}
          onChange={handleInputChange('phone')}
          error={errors.phone}
          placeholder="+1 234 567 8900"
          autoComplete="tel"
        />

        <FancyInput
          id="address"
          label="Address"
          icon={MapPin}
          value={formData.address}
          onChange={handleInputChange('address')}
          error={errors.address}
          placeholder="123 Main St, City, State 12345"
          autoComplete="address-line1"
        />

        <FancyInput
          id="aadharNo"
          label="Aadhar Number"
          icon={CreditCard}
          value={formData.aadharNo}
          onChange={handleInputChange('aadharNo')}
          error={errors.aadharNo}
          placeholder="1234 5678 9012"
          maxLength={14}
        />

        <div className="space-y-4">
          <div className="relative">
            <FancyInput
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              icon={Lock}
              value={formData.password}
              onChange={handleInputChange('password')}
              error={errors.password}
              placeholder="Create a strong password"
              autoComplete="new-password"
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

          {formData.password && (
            <PasswordStrengthMeter password={formData.password} />
          )}
        </div>

        <div className="relative">
          <FancyInput
            id="confirmPassword"
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            icon={Lock}
            value={formData.confirmPassword}
            onChange={handleInputChange('confirmPassword')}
            error={errors.confirmPassword}
            placeholder="Confirm your password"
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-9 text-muted-foreground hover:text-foreground focus-ring rounded"
            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <Checkbox
              id="agreeTerms"
              checked={formData.agreeTerms}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, agreeTerms: !!checked }))
              }
              className="mt-1"
              aria-describedby={errors.agreeTerms ? "agreeTerms-error" : undefined}
            />
            <div className="space-y-1">
              <Label htmlFor="agreeTerms" className="text-sm leading-relaxed cursor-pointer">
                I agree to the{' '}
                <Link to="/terms" className="text-primary hover:text-primary-glow underline">
                  Terms & Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-primary hover:text-primary-glow underline">
                  Privacy Policy
                </Link>
              </Label>
              {errors.agreeTerms && (
                <p id="agreeTerms-error" className="text-sm text-danger" role="alert">
                  {errors.agreeTerms}
                </p>
              )}
            </div>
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
        </div>

        <GradientButton
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          loading={isLoading}
          disabled={!isFormValid || isLoading}
        >
          Create Account
        </GradientButton>

        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link 
              to="/login" 
              className="text-primary hover:text-primary-glow underline font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </AuthCard>
  );
}