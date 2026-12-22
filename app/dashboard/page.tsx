// app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Booking } from '@/types';
import { Calendar, Clock, MapPin, User, Camera } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
};

const buttonVariants: Variants = {
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95 },
};

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, firebaseUser, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Firebase's auth state resolves asynchronously, so `user` starts out
    // null on every load — redirecting on that before `authLoading` clears
    // would bounce an already-logged-in visitor to /auth/login and back.
    if (authLoading) return;
    console.log('Dashboard: User state:', { user, firebaseUser, userProfile });
    if (!user) {
      console.log('No user, redirecting to /auth/login');
      router.push('/auth/login');
      return;
    }

    fetchBookings();
  }, [user, authLoading, router]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching bookings from /api/bookings/user');
      const token = await firebaseUser?.getIdToken();
      if (!token) {
        throw new Error('No authentication token available');
      }
      const response = await fetch('/api/bookings/user', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      console.log('Bookings response status:', response.status, response.statusText);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch bookings:', errorText);
        throw new Error(`Failed to fetch bookings: ${errorText}`);
      }
      const data = await response.json();
      console.log('Fetched bookings:', data);
      if (!Array.isArray(data)) {
        throw new Error('Invalid bookings data format');
      }
      setBookings(data);
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-navy-700 text-white hover:bg-navy-800';
      case 'rejected':
        return 'bg-red-500 text-white hover:bg-coral-600';
      default:
        return 'bg-yellow-400 text-gray-900 hover:bg-yellow-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'Approved';
      case 'rejected':
        return 'Declined';
      default:
        return 'Pending';
    }
  };

  if (!user) {
    return null; // Redirect handled in useEffect
  }

  return (
    <Layout>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-white min-h-screen"
      >
        {/* Header Section */}
        <motion.div
          variants={sectionVariants}
          className="bg-gradient-to-r from-navy-900 to-navy-700 rounded-2xl p-6 mb-8 shadow-lg"
        >
          <div className="flex items-center gap-4">
            {userProfile?.profileImageUrl ? (
              <motion.img
                src={userProfile.profileImageUrl}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border-4 border-white"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
              />
            ) : (
              <motion.div
                className="p-3 bg-white rounded-full"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <User className="h-8 w-8 text-navy-900" />
              </motion.div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-white">
                Welcome, {userProfile?.displayName || 'User'}!
              </h1>
              <p className="text-white/70">Manage your bookings and explore your photography journey.</p>
            </div>
          </div>
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-red-600 mb-6"
          >
            <p>Error: {error}</p>
            <Button onClick={fetchBookings} className="mt-4 bg-navy-900 hover:bg-navy-800 text-white">
              Retry
            </Button>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          variants={sectionVariants}
          className="flex flex-col sm:flex-row gap-4 mb-8"
        >
          {[
            {
              title: 'Book New Session',
              description: 'Schedule your next photography session',
              icon: <Camera className="h-6 w-6 text-navy-900" />,
              link: '/booking',
              buttonText: 'Book Now',
              buttonClass: 'bg-navy-900 hover:bg-navy-800 text-white',
            },
            {
              title: 'Update Profile',
              description: 'Edit your personal information',
              icon: <User className="h-6 w-6 text-navy-900" />,
              link: '/profile',
              buttonText: 'Edit Profile',
              buttonClass: 'border-navy-300 text-navy-700 hover:bg-navy-50',
            },
            {
              title: 'View Portfolio',
              description: 'Browse our latest work',
              icon: <Camera className="h-6 w-6 text-navy-900" />,
              link: '/portfolio',
              buttonText: 'View Gallery',
              buttonClass: 'border-navy-300 text-navy-700 hover:bg-navy-50',
            },
          ].map((action, index) => (
            <motion.div
              key={action.title}
              variants={cardVariants}
              custom={index}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.1 }}
              className="flex-1"
            >
              <Card className="text-center bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <motion.div
                    className="p-3 bg-navy-50 rounded-full w-fit mx-auto mb-4"
                    whileHover={{ rotate: 360, transition: { duration: 0.5 } }}
                  >
                    {action.icon}
                  </motion.div>
                  <h3 className="font-semibold text-navy-900 mb-2">{action.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{action.description}</p>
                  <Link href={action.link}>
                    <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
                      <Button className={`w-full rounded-full ${action.buttonClass}`}>
                        {action.buttonText}
                      </Button>
                    </motion.div>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Bookings Section */}
        <motion.div variants={sectionVariants}>
          <Card className="bg-white rounded-xl shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-navy-900">
                <Calendar className="h-5 w-5" />
                Recent Bookings
              </CardTitle>
              <p className="text-gray-600">Your recent photography session requests and their status</p>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-navy-900 mx-auto"></div>
                  <p className="mt-4 text-navy-900 text-lg font-medium">Loading bookings...</p>
                </div>
              ) : bookings.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="text-center py-8"
                >
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-navy-900 mb-2">No bookings yet</h3>
                  <p className="text-gray-600 mb-4">Start by booking your first photography session!</p>
                  <Link href="/booking">
                    <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
                      <Button className="bg-navy-900 hover:bg-navy-800 text-white rounded-full">
                        Book Your First Session
                      </Button>
                    </motion.div>
                  </Link>
                </motion.div>
              ) : (
                <div className="space-y-6">
                  {bookings.slice(0, 5).map((booking, index) => (
                    <motion.div
                      key={booking.bookingId}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: index * 0.1 }}
                      className="relative border-l-4 border-navy-700 bg-gray-50 rounded-lg p-6 hover:bg-gray-100 transition-all duration-300"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-navy-900">{booking.serviceCategory}</h3>
                            <Badge className={getStatusColor(booking.status)}>
                              {getStatusText(booking.status)}
                            </Badge>
                          </div>
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-navy-600" />
                              <span>{new Date(booking.startDateTime).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-navy-600" />
                              <span>
                                {new Date(booking.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                                {new Date(booking.endDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-navy-600" />
                              <span>{booking.location.address}</span>
                            </div>
                          </div>
                          {booking.additionalNotes && (
                            <div className="mt-3 p-3 bg-white border border-navy-100 rounded-md">
                              <p className="text-sm text-navy-900">
                                <strong>Notes:</strong> {booking.additionalNotes}
                              </p>
                            </div>
                          )}
                          {booking.adminNotes && (
                            <div className="mt-3 p-3 bg-coral-50 rounded-md">
                              <p className="text-sm text-coral-900">
                                <strong>Admin Response:</strong> {booking.adminNotes}
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 self-end sm:self-start">
                          Submitted {new Date(booking.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {bookings.length > 5 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="text-center pt-4"
                    >
                      <Link href="/bookings">
                        <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
                          <Button variant="outline" className="rounded-full border-navy-300 text-navy-700 hover:bg-navy-50">
                            View All Bookings ({bookings.length})
                          </Button>
                        </motion.div>
                      </Link>
                    </motion.div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </Layout>
  );
}