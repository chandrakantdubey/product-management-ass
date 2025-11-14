import React from 'react';
import { Star, Truck, Shield, Headphones } from 'lucide-react';

const HeroSection: React.FC = () => {
  return (
    <section className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
          Welcome to ShopHub
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto leading-relaxed">
          Discover amazing products at unbeatable prices. Shop with confidence and enjoy fast, secure delivery worldwide.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            Start Shopping
          </button>
          <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-200">
            View Categories
          </button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-16">
          <div className="flex flex-col items-center">
            <div className="p-4 bg-white/20 rounded-full mb-4">
              <Truck size={32} className="text-white" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Free Shipping</h3>
            <p className="text-blue-100 text-sm">On orders over $50</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="p-4 bg-white/20 rounded-full mb-4">
              <Shield size={32} className="text-white" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Secure Payment</h3>
            <p className="text-blue-100 text-sm">100% secure checkout</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="p-4 bg-white/20 rounded-full mb-4">
              <Headphones size={32} className="text-white" />
            </div>
            <h3 className="text-lg font-semibold mb-2">24/7 Support</h3>
            <p className="text-blue-100 text-sm">Always here to help</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="p-4 bg-white/20 rounded-full mb-4">
              <Star size={32} className="text-white" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Quality Guarantee</h3>
            <p className="text-blue-100 text-sm">30-day return policy</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
