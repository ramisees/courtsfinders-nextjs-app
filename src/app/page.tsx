'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SearchResults from '@/components/SearchResults';
import FindNearMe from '@/components/FindNearMe';
import AIRecommendations from '@/components/AIRecommendations';
import AdUnit from '@/components/AdUnit';
import dynamic from 'next/dynamic';
import { Court } from '@/types/court';
import { UserLocation } from '@/lib/geolocation';

// Dynamically import ProductChatbot with no SSR
const ProductChatbot = dynamic(() => import('@/components/ProductChatbot'), {
  ssr: false
});

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isLocationSearch, setIsLocationSearch] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [searchRadius, setSearchRadius] = useState<number | null>(null);
  const [locationSearchCourts, setLocationSearchCourts] = useState<Court[] | undefined>(undefined);
  const [showNewsletterModal, setShowNewsletterModal] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setHasSearched(true);
    setIsLocationSearch(false);
    setLocationSearchCourts(undefined); // Clear location search results
  };

  const handleLocationSearch = (courts: Court[], location: UserLocation, radius: number) => {
    setLocationSearchCourts(courts); // Store the filtered courts
    setUserLocation(location);
    setSearchRadius(radius);
    setIsLocationSearch(true);
    setHasSearched(true);
    setSearchQuery(''); // Clear text search when using location
  };

  const handleLocationError = (errorMessage: string) => {
    console.error('Location search error:', errorMessage);
    alert(errorMessage);
  };

  const handleRecommendationClick = (location: string, sport: string) => {
    setSearchQuery(location);
    setSelectedSport(sport);
    setHasSearched(true);
    setIsLocationSearch(false);
    setLocationSearchCourts(undefined);
  };

  const handleAISearchCourts = (query: string, sport: string) => {
    setSearchQuery(query);
    setSelectedSport(sport);
    setHasSearched(true);
    setIsLocationSearch(false);
    setLocationSearchCourts(undefined);

    // Scroll to search results
    setTimeout(() => {
      const resultsSection = document.getElementById('search-results');
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleNewsletterSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }

    setNewsletterStatus('loading');

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });

      if (response.ok) {
        setNewsletterStatus('success');
        setNewsletterEmail('');
        setTimeout(() => {
          setShowNewsletterModal(false);
          setNewsletterStatus('idle');
        }, 2000);
      } else {
        setNewsletterStatus('error');
      }
    } catch (error) {
      console.error('Newsletter signup error:', error);
      setNewsletterStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-black text-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="Courts Finder"
                width={300}
                height={240}
                className="h-48 w-auto"
                style={{ height: '192px', width: 'auto' }}
              />
            </div>
            <nav className="hidden md:flex space-x-8 items-center">
              <Link href="/" className="text-white hover:text-yellow-400 transition-colors font-medium">
                Home
              </Link>
              <Link href="/courts" className="text-white hover:text-yellow-400 transition-colors font-medium">
                Find Courts
              </Link>
              <Link href="/about" className="text-white hover:text-yellow-400 transition-colors font-medium">
                How It Works
              </Link>
              <button
                onClick={() => setShowNewsletterModal(true)}
                className="bg-yellow-400 text-black px-6 py-2 rounded-lg font-bold hover:bg-yellow-300 transition-colors"
              >
                📧 Get Court Alerts
              </button>
            </nav>
            <div className="md:hidden">
              <button className="text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-black text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Find Your Perfect Court
          </h1>
          <p className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto">
            Find tennis, basketball, pickleball, volleyball, racquetball, and multi-sport facilities with AI-powered recommendations
          </p>
          
          {/* Search Box Container */}
          <div id="search" className="max-w-4xl mx-auto">
            <form onSubmit={handleSearch} className="bg-white/10 backdrop-blur-sm p-6 rounded-lg mb-6">
              <input
                type="text"
                placeholder="Enter city, zip code, or address"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-base mb-4"
              />
              <div className="flex flex-col sm:flex-row gap-4">
                <select
                  value={selectedSport}
                  onChange={(e) => setSelectedSport(e.target.value)}
                  className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-base"
                >
                  <option value="">All Sports</option>
                  <option value="tennis">Tennis</option>
                  <option value="basketball">Basketball</option>
                  <option value="pickleball">Pickleball</option>
                  <option value="volleyball">Volleyball</option>
                  <option value="racquetball">Racquetball</option>
                  <option value="gym">Gym / Fitness Center</option>
                  <option value="multi">Multi-Sport</option>
                </select>
                <button
                  type="submit"
                  className="px-8 py-3 bg-yellow-400 text-black rounded hover:bg-yellow-300 transition-colors font-bold text-base whitespace-nowrap"
                >
                  Find Courts
                </button>
              </div>
            </form>

            {/* Find Near Me Section */}
            <FindNearMe
              onLocationSearch={handleLocationSearch}
              onError={handleLocationError}
              selectedSport={selectedSport}
              className="mb-6"
            />

            {/* AI Recommendations Section */}
            <AIRecommendations
              searchQuery={searchQuery}
              selectedSport={selectedSport}
              onRecommendationClick={handleRecommendationClick}
              onSearchCourts={handleAISearchCourts}
            />
          </div>
        </div>
      </section>

      {/* Ad Unit - Top of Results */}
      <AdUnit
        adSlot="1234567890"
        className="max-w-7xl mx-auto px-4 py-8"
      />

      {/* Search Results Section */}
      {hasSearched && (
        <section id="search-results" className="py-12 bg-gray-50">{/* ...existing code... */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isLocationSearch && userLocation ? (
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Courts near your location
                </h2>
                <p className="text-gray-600">
                  Found within {searchRadius} miles of your current location
                </p>
              </div>
            ) : (
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Search Results for &quot;{searchQuery}&quot;
                </h2>
                {selectedSport && (
                  <p className="text-gray-600">
                    Filtered by: {selectedSport}
                  </p>
                )}
              </div>
            )}
            
            <SearchResults 
              searchQuery={isLocationSearch ? '' : searchQuery}
              selectedSport={selectedSport}
              preFilteredCourts={isLocationSearch ? locationSearchCourts : undefined}
              userLocation={userLocation ? { lat: userLocation.latitude, lng: userLocation.longitude } : null}
              searchRadius={searchRadius}
            />
          </div>
        </section>
      )}

      {/* Sports Categories */}
      <section className={`py-20 ${hasSearched ? 'bg-white' : 'bg-gray-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            Explore Sports Facilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg p-8 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-yellow-400 text-6xl mb-6">
                🎾
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Tennis Courts</h3>
              <p className="text-gray-600 mb-6">
                Find tennis courts with various surfaces, lighting options, and amenities.
              </p>
              <Link href="/courts/tennis" className="inline-block bg-yellow-400 text-black px-6 py-3 rounded hover:bg-yellow-300 transition-colors font-bold">
                Explore
              </Link>
            </div>
            
            <div className="bg-white rounded-lg p-8 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-yellow-400 text-6xl mb-6">
                🏀
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Basketball Courts</h3>
              <p className="text-gray-600 mb-6">
                Discover indoor and outdoor basketball courts for casual or competitive play.
              </p>
              <Link href="/courts/basketball" className="inline-block bg-yellow-400 text-black px-6 py-3 rounded hover:bg-yellow-300 transition-colors font-bold">
                Explore
              </Link>
            </div>
            
            <div className="bg-white rounded-lg p-8 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-yellow-400 text-6xl mb-6">
                🏃
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Multi-Sport Facilities</h3>
              <p className="text-gray-600 mb-6">
                Access comprehensive sports complexes with equipment rental and coaching.
              </p>
              <Link href="/courts/multi-sport" className="inline-block bg-yellow-400 text-black px-6 py-3 rounded hover:bg-yellow-300 transition-colors font-bold">
                Explore
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            How Courts Finder Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-yellow-400 text-black w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Search</h3>
              <p className="text-gray-600">Enter your location to find courts near you</p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-400 text-black w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Compare</h3>
              <p className="text-gray-600">Browse facilities, check availability and prices</p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-400 text-black w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Play</h3>
              <p className="text-gray-600">Find and secure your court time</p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-400 text-black w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                4
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Play</h3>
              <p className="text-gray-600">Enjoy your game at your chosen facility</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-12">What Our Users Say</h2>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8">
            <p className="text-xl italic mb-6">
              &quot;Courts Finder made it so easy to find a tennis court for my weekend games. No more calling around to check availability!&quot;
            </p>
            <div>
              <p className="font-bold">Sarah J.</p>
              <p className="text-yellow-400">Tennis Player</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <Image
                src="/images/logo.png"
                alt="Courts Finder"
                width={300}
                height={240}
                className="h-48 w-auto mb-4"
                style={{ height: '192px', width: 'auto' }}
              />
              <p className="text-gray-400">Making sports accessible to everyone since 2024.</p>
            </div>
            
            <div>
              <h4 className="text-yellow-400 font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link href="/" className="text-gray-300 hover:text-yellow-400 transition-colors">Home</Link></li>
                <li><Link href="/courts" className="text-gray-300 hover:text-yellow-400 transition-colors">Find Courts</Link></li>
                <li><Link href="/about" className="text-gray-300 hover:text-yellow-400 transition-colors">How It Works</Link></li>
                <li><Link href="/about" className="text-gray-300 hover:text-yellow-400 transition-colors">About Us</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-yellow-400 font-bold mb-4">Contact Us</h4>
              <p className="text-gray-300 mb-2">Email: info@courtsfinder.com</p>
              <p className="text-gray-300 mb-4">Phone: (555) 123-4567</p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-300 hover:text-yellow-400 text-xl">📘</a>
                <a href="#" className="text-gray-300 hover:text-yellow-400 text-xl">🐦</a>
                <a href="#" className="text-gray-300 hover:text-yellow-400 text-xl">📷</a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">&copy; 2024 Courts Finder. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Product Chatbot - Floating */}
      <ProductChatbot
        currentCourtSearch={{
          searchQuery,
          selectedSport,
          searchResults: locationSearchCourts,
          location: userLocation ? { lat: userLocation.latitude, lng: userLocation.longitude } : null
        }}
      />

      {/* Newsletter Signup Modal */}
      {showNewsletterModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-8 relative">
            <button
              onClick={() => setShowNewsletterModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>

            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Get Court Alerts 📧
            </h2>
            <p className="text-gray-600 mb-6">
              Subscribe to receive weekly updates on the best courts near you, exclusive deals on sports equipment, and special offers!
            </p>

            {newsletterStatus === 'success' ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-green-800 font-semibold">✅ Success!</p>
                <p className="text-green-600 text-sm mt-1">You're subscribed to Court Alerts</p>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSignup} className="space-y-4">
                <div>
                  <label htmlFor="newsletter-email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    required
                  />
                </div>

                {newsletterStatus === 'error' && (
                  <p className="text-red-600 text-sm">
                    Something went wrong. Please try again.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={newsletterStatus === 'loading'}
                  className="w-full bg-yellow-400 text-black font-bold py-3 rounded-lg hover:bg-yellow-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {newsletterStatus === 'loading' ? 'Subscribing...' : 'Subscribe Now'}
                </button>

                <p className="text-xs text-gray-500 text-center">
                  We respect your privacy. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
