import { describe, expect, it } from 'vitest';
import { buildHeaderNavigationSections, type HeaderNavigationSection } from './headerNavigation';

const makeSection = (
  overrides: Partial<HeaderNavigationSection> & Pick<HeaderNavigationSection, 'id' | 'section_type'>,
): HeaderNavigationSection => ({
  id: overrides.id,
  section_type: overrides.section_type,
  name: overrides.name ?? overrides.id,
  heading: overrides.heading,
  show_heading: overrides.show_heading ?? true,
  sort_order: overrides.sort_order ?? 0,
  is_visible: overrides.is_visible ?? true,
});

describe('buildHeaderNavigationSections', () => {
  it('keeps categories first, then Ads, Featured Cards, and Offers by homepage heading', () => {
    const categories = makeSection({ id: 'category', section_type: 'categories', name: 'Software' });
    const adsTwo = makeSection({
      id: 'ads-two',
      section_type: 'ads_2col',
      name: 'old ads label',
      heading: 'Technology Ads',
    });
    const adsOne = makeSection({
      id: 'ads-one',
      section_type: 'ads_1col',
      name: 'second ads label',
      heading: 'Partner Offers',
    });
    const communities = makeSection({
      id: 'communities',
      section_type: 'cards',
      name: 'old card label',
      heading: 'Communities',
    });
    const share = makeSection({ id: 'share', section_type: 'cards', name: 'Share', heading: 'Share' });
    const offers = makeSection({
      id: 'offers',
      section_type: 'offers',
      name: 'old offers label',
      heading: 'Special Offers',
    });

    expect(buildHeaderNavigationSections([offers, communities, adsTwo, categories, share, adsOne])).toEqual([
      categories,
      { ...adsTwo, name: 'Technology Ads' },
      { ...adsOne, name: 'Partner Offers' },
      { ...communities, name: 'Communities' },
      { ...share, name: 'Share' },
      { ...offers, name: 'Special Offers' },
    ]);
  });

  it('omits sections disabled on the homepage or with their heading hidden', () => {
    const sections = [
      makeSection({ id: 'visible', section_type: 'ads_3col', heading: 'Visible Ads' }),
      makeSection({ id: 'disabled', section_type: 'ads_1col', is_visible: false }),
      makeSection({ id: 'hidden-heading', section_type: 'ads_2col', show_heading: false }),
      makeSection({ id: 'disabled-card', section_type: 'cards', is_visible: false }),
      makeSection({ id: 'hidden-card-heading', section_type: 'cards', show_heading: false }),
      makeSection({ id: 'disabled-offer', section_type: 'offers', is_visible: false }),
      makeSection({ id: 'hidden-offer-heading', section_type: 'offers', show_heading: false }),
    ];

    expect(buildHeaderNavigationSections(sections).map(({ id }) => id)).toEqual(['visible']);
  });

  it('uses the current section records and falls back to the configured name when no heading is set', () => {
    const oldSections = [makeSection({ id: 'old', section_type: 'ads_1col', heading: 'Old name' })];
    const updatedSections = [
      makeSection({ id: 'renamed', section_type: 'ads_1col', name: 'Technology Ads', heading: null }),
      makeSection({ id: 'new-card', section_type: 'cards', name: 'Share', heading: 'Share' }),
      makeSection({ id: 'new-offer', section_type: 'offers', name: 'Weekend Deals', heading: null }),
    ];

    expect(buildHeaderNavigationSections(oldSections).map(({ name }) => name)).toEqual(['Old name']);
    expect(buildHeaderNavigationSections(updatedSections).map(({ id, name }) => [id, name])).toEqual([
      ['renamed', 'Technology Ads'],
      ['new-card', 'Share'],
      ['new-offer', 'Weekend Deals'],
    ]);
  });
});
