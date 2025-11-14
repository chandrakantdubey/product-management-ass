import { useState } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ProductList from './components/ProductList';
import CategorySidebar from './components/CategorySidebar';
import Footer from './components/Footer';

function App() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const cartItemCount = 0; // TODO: Implement cart functionality

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <Header cartItemCount={cartItemCount} />

      <HeroSection />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar */}
          <aside className="lg:w-72 xl:w-80 flex-shrink-0 order-2 lg:order-1">
            <div className="sticky top-24">
              <CategorySidebar
                selectedCategory={selectedCategory}
                onCategorySelect={handleCategorySelect}
              />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 order-1 lg:order-2">
            <div className="mb-8">
              <div className="text-center lg:text-left">
                <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                  {selectedCategory ? 'Category Products' : 'Featured Products'}
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto lg:mx-0">
                  Discover our amazing collection of products. Find everything you need with great prices and quality.
                </p>
              </div>
            </div>

            <ProductList selectedCategory={selectedCategory} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
