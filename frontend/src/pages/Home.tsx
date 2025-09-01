import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { GradientButton } from '@/components/ui/GradientButton';
import { 
  TrendingUp, 
  DollarSign, 
  BarChart3, 
  Bot, 
  Shield, 
  Zap,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Sign Up',
    description: 'Create your account with basic information',
    icon: Shield
  },
  {
    number: '02',
    title: 'Add Funds',
    description: 'Deposit money to start trading',
    icon: DollarSign
  },
  {
    number: '03',
    title: 'Browse Stocks',
    description: 'Explore real-time stock prices and data',
    icon: BarChart3
  },
  {
    number: '04',
    title: 'Buy & Sell',
    description: 'Execute trades with a single click',
    icon: TrendingUp
  },
  {
    number: '05',
    title: 'Track P&L',
    description: 'Monitor your portfolio performance',
    icon: Zap
  },
  {
    number: '06',
    title: 'AI Automation',
    description: 'Set up intelligent trading rules',
    icon: Bot
  }
];

const features = [
  'Real-time stock prices',
  'Instant buy/sell execution',
  'Portfolio tracking',
  'AI-powered insights',
  'Risk management tools',
  'Mobile responsive design'
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen gradient-animated">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-20 lg:py-32">
          <div className="text-center space-y-8 max-w-4xl mx-auto">
            <div className="space-y-4 animate-fade-in">
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight">
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  AI Stock Agent
                </span>
              </h1>
              <p className="text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Intelligent trading platform powered by AI. Make smarter investment decisions with real-time insights and automated strategies.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <GradientButton variant="hero" size="lg" className="text-lg px-8 py-6">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </GradientButton>
                </Link>
              ) : (
                <>
                  <Link to="/signup">
                    <GradientButton variant="hero" size="lg" className="text-lg px-8 py-6">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </GradientButton>
                  </Link>
                  <Link to="/login">
                    <GradientButton variant="primary" size="lg" className="text-lg px-8 py-6">
                      Sign In
                    </GradientButton>
                  </Link>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12 animate-scale-in">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 glass rounded-lg p-3">
                  <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 glass rounded-full p-4 animate-bounce-subtle">
          <TrendingUp className="h-6 w-6 text-success" />
        </div>
        <div className="absolute top-40 right-20 glass rounded-full p-4 animate-bounce-subtle" style={{ animationDelay: '1s' }}>
          <BarChart3 className="h-6 w-6 text-primary" />
        </div>
        <div className="absolute bottom-40 left-20 glass rounded-full p-4 animate-bounce-subtle" style={{ animationDelay: '2s' }}>
          <Bot className="h-6 w-6 text-accent" />
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              How It <span className="bg-gradient-primary bg-clip-text text-transparent">Works</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get started with AI Stock Agent in just a few simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div 
                key={index}
                className="glass rounded-xl p-6 space-y-4 hover:shadow-glow transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-primary rounded-full p-3">
                    <step.icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="text-2xl font-bold text-accent">{step.number}</div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="glass rounded-2xl p-12 text-center space-y-8 max-w-4xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-bold">
              Ready to Start <span className="bg-gradient-primary bg-clip-text text-transparent">Trading</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join thousands of investors who trust AI Stock Agent for their trading needs
            </p>
            
            {!isAuthenticated && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signup">
                  <GradientButton variant="hero" size="lg" className="text-lg px-8 py-6">
                    Start Trading Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </GradientButton>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}