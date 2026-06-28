import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RecipeList from './pages/RecipeList';
import RecipeDetail from './pages/RecipeDetail';
import RecipeCreate from './pages/RecipeCreate';
import RecipeEdit from './pages/RecipeEdit';
import ImportRecipe from './pages/ImportRecipe';
import MealPlanner from './pages/MealPlanner';
import ShoppingListPage from './pages/ShoppingListPage';
import Categories from './pages/Categories';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

const hearthTheme = {
  token: {
    colorPrimary: '#2B5748',
    borderRadius: 10,
    fontFamily: 'Montserrat, sans-serif',
    colorBgLayout: '#F1F5EC',
    colorBorderSecondary: '#DEE5D8',
    colorText: '#48564E',
    colorTextHeading: '#273338',
    colorTextSecondary: '#5B6B61',
    colorBgContainer: '#FFFFFF',
  },
  components: {
    Card: {
      borderRadiusLG: 14,
    },
    Button: {
      borderRadius: 10,
    },
  },
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={hearthTheme}>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/recipes" element={<RecipeList />} />
              <Route path="/recipes/new" element={<RecipeCreate />} />
              <Route path="/recipes/:id" element={<RecipeDetail />} />
              <Route path="/recipes/:id/edit" element={<RecipeEdit />} />
              <Route path="/import" element={<ImportRecipe />} />
              <Route path="/meal-plans" element={<MealPlanner />} />
              <Route path="/meal-plans/shopping-list" element={<ShoppingListPage />} />
              <Route path="/categories" element={<Categories />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
