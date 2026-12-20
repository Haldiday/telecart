import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Index from './Index';

const mockHomeData = vi.hoisted(() => ({
  heroSettings: { hero_visible: true },
  sections: [
    { id: 'categories', section_type: 'categories', name: 'Categories', sort_order: 0, is_visible: true },
    { id: 'ads', section_type: 'ads_1col', name: 'Ads', sort_order: 1, is_visible: true },
    { id: 'cards', section_type: 'cards', name: 'Featured Cards', sort_order: 2, is_visible: true },
  ],
}));

vi.mock('@tanstack/react-query', () => ({
  useQuery: ({ queryKey }: { queryKey: readonly string[] }) => ({
    data: queryKey[0] === 'pageSections' ? mockHomeData.sections : mockHomeData.heroSettings,
    isLoading: false,
  }),
  useQueryClient: () => ({ invalidateQueries: () => Promise.resolve() }),
}));

vi.mock('react-router-dom', () => ({
  useLocation: () => ({ hash: '' }),
  useNavigate: () => () => {},
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    channel: () => ({
      on() {
        return this;
      },
      subscribe: () => ({ unsubscribe: () => {} }),
    }),
  },
}));

vi.mock('@/contexts/SearchContext', () => ({
  useSearch: () => ({ showMobileStickySearch: false }),
}));

vi.mock('@/components/layout/Header', () => ({ default: () => <header /> }));
vi.mock('@/components/layout/Footer', () => ({ default: () => <footer /> }));
vi.mock('@/components/home/HeroSection', () => ({
  default: () => <div data-testid="hero-section">Hero</div>,
}));
vi.mock('@/components/home/CategoriesSection', () => ({
  default: () => <div data-testid="categories-section">Categories</div>,
}));
vi.mock('@/components/home/Ads1ColSection', () => ({
  default: () => <div data-testid="ads-section">Ads</div>,
}));
vi.mock('@/components/home/FeaturedCards', () => ({
  default: () => <div data-testid="cards-section">Featured Cards</div>,
}));

describe('homepage hero visibility', () => {
  beforeEach(() => {
    mockHomeData.heroSettings = { hero_visible: true };
    mockHomeData.sections.forEach(section => {
      section.is_visible = true;
    });
  });

  afterEach(cleanup);

  it('keeps the existing hero and section order when enabled', () => {
    render(<Index />);

    const main = screen.getByRole('main');
    expect(main).toHaveClass('pt-24', 'md:pt-32');
    expect(main.firstElementChild).toContainElement(screen.getByTestId('hero-section'));
    expect([...main.querySelectorAll('[data-testid]')].map(element => element.getAttribute('data-testid'))).toEqual([
      'hero-section',
      'categories-section',
      'ads-section',
      'cards-section',
    ]);
  });

  it('removes the hero wrapper and starts with the first visible section when disabled', () => {
    mockHomeData.heroSettings = { hero_visible: false };
    mockHomeData.sections[0].is_visible = false;
    render(<Index />);

    const main = screen.getByRole('main');
    expect(main).not.toHaveClass('pt-24');
    expect(main.style.paddingTop).toBe('0px');
    expect(screen.queryByTestId('hero-section')).not.toBeInTheDocument();
    expect(main.firstElementChild).toContainElement(screen.getByTestId('ads-section'));
    expect([...main.querySelectorAll('[data-testid]')].map(element => element.getAttribute('data-testid'))).toEqual([
      'ads-section',
      'cards-section',
    ]);
  });
});
