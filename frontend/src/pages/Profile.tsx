import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { FancyInput } from '@/components/ui/FancyInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { User, Mail, Phone, MapPin, Calendar, DollarSign, BarChart3 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      updateUser(formData);
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      
      setEditing(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">
            <span className="bg-gradient-primary bg-clip-text text-transparent">Profile</span>
          </h1>
          <p className="text-muted-foreground">Manage your account information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats Cards */}
          <div className="space-y-6">
            <div className="glass rounded-xl p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <DollarSign className="h-8 w-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Account Balance</h3>
                  <p className="text-2xl font-bold text-accent">${user.balance.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-8 w-8 text-primary" />
                <div>
                  <h3 className="font-semibold">Total Trades</h3>
                  <p className="text-2xl font-bold text-primary">{user.tradesCount}</p>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <Calendar className="h-8 w-8 text-success" />
                <div>
                  <h3 className="font-semibold">Last Login</h3>
                  <p className="text-sm text-muted-foreground">
                    {user.lastLogin.toLocaleDateString()} at {user.lastLogin.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <div className="glass rounded-xl p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-semibold">Personal Information</h2>
                {!editing && (
                  <GradientButton variant="primary" onClick={() => setEditing(true)}>
                    Edit Profile
                  </GradientButton>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FancyInput
                    id="firstName"
                    label="First Name"
                    icon={User}
                    value={editing ? formData.firstName : user.firstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    disabled={!editing}
                  />
                  
                  <FancyInput
                    id="lastName"
                    label="Last Name"
                    icon={User}
                    value={editing ? formData.lastName : user.lastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    disabled={!editing}
                  />
                </div>

                <FancyInput
                  id="email"
                  label="Email Address"
                  type="email"
                  icon={Mail}
                  value={user.email}
                  disabled
                  helper="Email cannot be changed"
                />

                <FancyInput
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  icon={Phone}
                  value={editing ? formData.phone : user.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={!editing}
                />

                <FancyInput
                  id="address"
                  label="Address"
                  icon={MapPin}
                  value={editing ? formData.address : user.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  disabled={!editing}
                />

                <FancyInput
                  id="aadharNo"
                  label="Aadhar Number"
                  value={user.aadharNo}
                  disabled
                  helper="Aadhar number cannot be changed"
                />

                {editing && (
                  <div className="flex space-x-4">
                    <GradientButton
                      type="submit"
                      variant="success"
                      loading={loading}
                      disabled={loading}
                    >
                      Save Changes
                    </GradientButton>
                    <GradientButton
                      type="button"
                      variant="danger"
                      onClick={() => {
                        setEditing(false);
                        setFormData({
                          firstName: user.firstName,
                          lastName: user.lastName,
                          phone: user.phone,
                          address: user.address,
                        });
                      }}
                      disabled={loading}
                    >
                      Cancel
                    </GradientButton>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}