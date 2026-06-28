import { useState } from 'react';
import { Row, Col, Segmented, Spin, Empty, Button } from 'antd';
import { BookOpen, Clock, Calendar, ChefHat, Utensils, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useRecipes } from '../hooks/useRecipes';
import { useMealPlans } from '../hooks/useMealPlans';
import RecipeCard from '../components/RecipeCard';
import type { MealType } from '@recipe-management/shared';

// ─── Greeting helpers ────────────────────────────────────────────────────────
function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// ─── Design tokens ───────────────────────────────────────────────────────────
const mealTypeStyles: Record<MealType, { bg: string; color: string; label: string }> = {
  breakfast: { bg: '#FFF1DC', color: '#C77A1F', label: 'Breakfast' },
  lunch:     { bg: '#E5F1EA', color: '#2E7D4F', label: 'Lunch'     },
  dinner:    { bg: '#E1F1FB', color: '#1E6FA0', label: 'Dinner'    },
  snack:     { bg: '#FCE3EC', color: '#B23E6B', label: 'Snack'     },
};

const GRADIENTS = [
  'linear-gradient(135deg, #9CB080 0%, #618764 50%, #2B5748 100%)',
  'linear-gradient(135deg, #C8A97A 0%, #9CB080 50%, #618764 100%)',
  'linear-gradient(135deg, #D4956A 0%, #9CB080 60%, #2B5748 100%)',
];

// ─── Sub-components ──────────────────────────────────────────────────────────
interface StatCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: number | string;
  compact?: boolean;
}

function StatCard({ icon, iconBg, label, value, compact = false }: StatCardProps) {
  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      border: '1px solid #DEE5D8',
      borderRadius: 14,
      padding: compact ? '14px 16px' : '20px 22px',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      flex: compact ? '1 1 auto' : undefined,
    }}>
      <div style={{
        width: compact ? 36 : 44,
        height: compact ? 36 : 44,
        borderRadius: 10,
        backgroundColor: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: compact ? 20 : 26, fontWeight: 700, color: '#273338', lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: 12, color: '#8E9D93', fontWeight: 500, marginTop: 3 }}>{label}</div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const [layout, setLayout] = useState<'Overview' | 'Focus'>('Overview');

  const today = dayjs().format('YYYY-MM-DD');
  const weekEnd = dayjs().add(7, 'day').format('YYYY-MM-DD');

  const { data: recipesData, isLoading: recipesLoading } = useRecipes({ page: 1, limit: 4 });
  const { data: upcomingMeals, isLoading: mealsLoading } = useMealPlans(today, weekEnd);
  // fetch more recipes for focus layout "today's lineup"
  const { data: allRecipesData } = useRecipes({ page: 1, limit: 8 });

  const isLoading = recipesLoading || mealsLoading;

  const recentRecipes = recipesData?.data ?? [];
  const allMeals = upcomingMeals ?? [];
  const todayMeals = allMeals.filter(m => m.date === today);
  const totalRecipes = recipesData?.total ?? 0;
  const weekMealsCount = allMeals.length;

  // Featured meal for Focus layout: tonight's dinner or first upcoming
  const featuredMeal =
    allMeals.find(m => m.date === today && m.mealType === 'dinner') ||
    todayMeals[0] ||
    allMeals[0];

  const todayLineup = allRecipesData?.data?.slice(0, 3) ?? recentRecipes.slice(0, 3);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '0 0 40px' }}>

      {/* ── Page header ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#8E9D93', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 4 }}>
            {dayjs().format('dddd, MMMM D')}
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: '#273338', lineHeight: 1.2 }}>
            {getGreeting()}, Linh
          </h1>
        </div>
        <Segmented
          value={layout}
          onChange={(val) => setLayout(val as 'Overview' | 'Focus')}
          options={['Overview', 'Focus']}
          style={{ backgroundColor: '#EDF2E8', borderRadius: 8 }}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {layout === 'Overview' ? (
        <OverviewLayout
          totalRecipes={totalRecipes}
          todayMeals={todayMeals.length}
          weekMealsCount={weekMealsCount}
          recentRecipes={recentRecipes}
          upcomingMeals={allMeals.slice(0, 5)}
          navigate={navigate}
        />
      ) : (
        <FocusLayout
          featuredMeal={featuredMeal}
          totalRecipes={totalRecipes}
          todayMealsCount={todayMeals.length}
          weekMealsCount={weekMealsCount}
          todayLineup={todayLineup}
          navigate={navigate}
        />
      )}
    </div>
  );
}

// ─── Overview Layout ──────────────────────────────────────────────────────────
interface OverviewLayoutProps {
  totalRecipes: number;
  todayMeals: number;
  weekMealsCount: number;
  recentRecipes: any[];
  upcomingMeals: any[];
  navigate: (path: string) => void;
}

function OverviewLayout({ totalRecipes, todayMeals, weekMealsCount, recentRecipes, upcomingMeals, navigate }: OverviewLayoutProps) {
  return (
    <>
      {/* Stat cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
        <Col xs={24} sm={8}>
          <StatCard
            icon={<BookOpen size={20} color="#2B5748" strokeWidth={1.8} />}
            iconBg="rgba(97,135,100,0.15)"
            label="Total Recipes"
            value={totalRecipes}
          />
        </Col>
        <Col xs={24} sm={8}>
          <StatCard
            icon={<Utensils size={20} color="#618764" strokeWidth={1.8} />}
            iconBg="rgba(156,176,128,0.18)"
            label="Today's Meals"
            value={todayMeals}
          />
        </Col>
        <Col xs={24} sm={8}>
          <StatCard
            icon={<Calendar size={20} color="#2B5748" strokeWidth={1.8} />}
            iconBg="rgba(97,135,100,0.15)"
            label="This Week's Plans"
            value={weekMealsCount}
          />
        </Col>
      </Row>

      {/* Recent Recipes */}
      <div style={{ marginBottom: 10 }}>
        <SectionHeader title="Recent Recipes" actionLabel="View all" onAction={() => navigate('/recipes')} />
      </div>
      {recentRecipes.length > 0 ? (
        <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
          {recentRecipes.map((recipe, idx) => (
            <Col key={recipe.id} xs={24} sm={12} md={6}>
              <RecipeCard recipe={recipe} gradientIndex={idx} />
            </Col>
          ))}
        </Row>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No recipes yet — add your first recipe!"
          style={{ marginBottom: 32, padding: '24px 0' }}
        />
      )}

      {/* Upcoming Meals */}
      <div style={{ marginBottom: 10 }}>
        <SectionHeader title="Upcoming Meals" actionLabel="Planner" onAction={() => navigate('/meal-planner')} />
      </div>
      {upcomingMeals.length > 0 ? (
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DEE5D8',
          borderRadius: 14,
          overflow: 'hidden',
        }}>
          {upcomingMeals.map((meal, idx) => {
            const mt = meal.mealType as MealType;
            const style = mealTypeStyles[mt] ?? mealTypeStyles.dinner;
            const isLast = idx === upcomingMeals.length - 1;
            return (
              <div
                key={meal.id}
                onClick={() => meal.recipeId && navigate(`/recipes/${meal.recipeId}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '14px 20px',
                  borderBottom: isLast ? 'none' : '1px solid #E7EDE2',
                  cursor: meal.recipeId ? 'pointer' : 'default',
                  transition: 'background-color 140ms ease-out',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F4F7F0')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                {/* Date block */}
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  backgroundColor: '#F4F7F0',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#273338', lineHeight: 1 }}>
                    {dayjs(meal.date).format('D')}
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: '#8E9D93', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                    {dayjs(meal.date).format('MMM')}
                  </div>
                </div>

                {/* Meal type chip */}
                <span style={{
                  backgroundColor: style.bg,
                  color: style.color,
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: 20,
                  flexShrink: 0,
                  textTransform: 'capitalize',
                }}>
                  {style.label}
                </span>

                {/* Recipe name */}
                <span style={{ fontSize: 14, fontWeight: 500, color: '#273338', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {meal.recipe?.title ?? 'Untitled recipe'}
                </span>

                {/* Day label */}
                <span style={{ fontSize: 12, color: '#8E9D93', flexShrink: 0 }}>
                  {meal.date === dayjs().format('YYYY-MM-DD') ? 'Today' : dayjs(meal.date).format('ddd')}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No upcoming meals — open the planner to add some"
          style={{ padding: '24px 0' }}
        />
      )}
    </>
  );
}

// ─── Focus Layout ─────────────────────────────────────────────────────────────
interface FocusLayoutProps {
  featuredMeal: any;
  totalRecipes: number;
  todayMealsCount: number;
  weekMealsCount: number;
  todayLineup: any[];
  navigate: (path: string) => void;
}

function FocusLayout({ featuredMeal, totalRecipes, todayMealsCount, weekMealsCount, todayLineup, navigate }: FocusLayoutProps) {
  const featuredRecipe = featuredMeal?.recipe;
  const mealLabel = featuredMeal
    ? `Tonight · ${mealTypeStyles[featuredMeal.mealType as MealType]?.label ?? 'Dinner'}`
    : 'Tonight · Dinner';

  const totalTime = featuredRecipe
    ? (featuredRecipe.prepTime || 0) + (featuredRecipe.cookTime || 0)
    : 0;

  return (
    <>
      {/* Hero row: featured card + compact stats */}
      <Row gutter={20} style={{ marginBottom: 28 }}>
        {/* Featured hero card */}
        <Col xs={24} md={16}>
          <div style={{
            background: 'linear-gradient(135deg, #9CB080 0%, #618764 45%, #2B5748 100%)',
            borderRadius: 18,
            padding: '36px 36px 32px',
            minHeight: 240,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Watermark icon */}
            <div style={{ position: 'absolute', right: 28, top: '50%', transform: 'translateY(-50%)', opacity: 0.08 }}>
              <ChefHat size={140} color="#FFFFFF" strokeWidth={1.2} />
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 10 }}>
                {mealLabel}
              </div>
              <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, maxWidth: '75%' }}>
                {featuredRecipe?.title ?? 'No recipe planned'}
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 24 }}>
              {totalTime > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={16} color="rgba(255,255,255,0.8)" strokeWidth={1.8} />
                  <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>{totalTime} min</span>
                </div>
              )}
              {featuredRecipe?.servings && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Utensils size={16} color="rgba(255,255,255,0.8)" strokeWidth={1.8} />
                  <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>{featuredRecipe.servings} servings</span>
                </div>
              )}
              {featuredRecipe && (
                <Button
                  type="primary"
                  icon={<Play size={14} strokeWidth={2} style={{ marginRight: 4 }} />}
                  onClick={() => navigate(`/recipes/${featuredMeal.recipeId}`)}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    borderColor: 'rgba(255,255,255,0.5)',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    borderRadius: 8,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  Start cooking
                </Button>
              )}
            </div>
          </div>
        </Col>

        {/* Compact stat column */}
        <Col xs={24} md={8}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
            <StatCard
              icon={<BookOpen size={17} color="#2B5748" strokeWidth={1.8} />}
              iconBg="rgba(97,135,100,0.15)"
              label="Total Recipes"
              value={totalRecipes}
              compact
            />
            <StatCard
              icon={<Utensils size={17} color="#618764" strokeWidth={1.8} />}
              iconBg="rgba(156,176,128,0.18)"
              label="Today's Meals"
              value={todayMealsCount}
              compact
            />
            <StatCard
              icon={<Calendar size={17} color="#2B5748" strokeWidth={1.8} />}
              iconBg="rgba(97,135,100,0.15)"
              label="This Week's Plans"
              value={weekMealsCount}
              compact
            />
          </div>
        </Col>
      </Row>

      {/* Today's lineup */}
      <div style={{ marginBottom: 10 }}>
        <SectionHeader title="Today's lineup" actionLabel="View all recipes" onAction={() => navigate('/recipes')} />
      </div>
      {todayLineup.length > 0 ? (
        <Row gutter={[16, 16]}>
          {todayLineup.map((recipe, idx) => (
            <Col key={recipe.id} xs={24} sm={8}>
              <RecipeCard recipe={recipe} gradientIndex={idx} />
            </Col>
          ))}
        </Row>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No recipes yet"
        />
      )}
    </>
  );
}

// ─── Utility: Section header ──────────────────────────────────────────────────
function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel: string; onAction: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
      <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#273338' }}>{title}</h2>
      <button
        onClick={onAction}
        style={{
          background: 'none',
          border: 'none',
          color: '#2B5748',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
          padding: '4px 0',
          textDecoration: 'underline',
          textUnderlineOffset: 2,
        }}
      >
        {actionLabel}
      </button>
    </div>
  );
}
