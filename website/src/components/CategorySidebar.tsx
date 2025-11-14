import React, { useState, useEffect } from 'react';
import { type Category, apiService } from '../services/api';
import { ChevronDown, ChevronRight, ShoppingBag } from 'lucide-react';

interface CategorySidebarProps {
  selectedCategory: string | null;
  onCategorySelect: (categoryId: string | null) => void;
}

const CategorySidebar: React.FC<CategorySidebarProps> = ({ selectedCategory, onCategorySelect }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await apiService.getCategories();
        setCategories(Array.isArray(categories) ? categories : []);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 border-b border-gray-100"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ShoppingBag size={20} className="text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-800 text-lg">Categories</h3>
        </div>
        {isExpanded ? (
          <ChevronDown size={20} className="text-gray-500" />
        ) : (
          <ChevronRight size={20} className="text-gray-500" />
        )}
      </button>

      {isExpanded && (
        <div className="px-5 pb-5">
          <button
            onClick={() => onCategorySelect(null)}
            className={`w-full text-left px-4 py-3 rounded-lg mb-3 transition-all duration-200 font-medium ${
              selectedCategory === null
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-100 hover:shadow-md'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-current opacity-60"></div>
              <span>All Products</span>
            </div>
          </button>

          <div className="space-y-2">
            {(categories || []).map((category) => (
              <button
                key={category.id}
                onClick={() => onCategorySelect(category.id.toString())}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                  selectedCategory === category.id.toString()
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-current opacity-40"></div>
                    <span>{category.name}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CategorySidebar;
