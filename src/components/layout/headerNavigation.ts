export interface HeaderNavigationSection {
  id: string;
  section_type: string;
  name: string;
  heading?: string | null;
  show_heading?: boolean | null;
  sort_order: number;
  is_visible: boolean;
}

export function buildHeaderNavigationSections(sections: HeaderNavigationSection[]) {
  const visibleHeadingSections = sections.filter(
    (section) => section.is_visible && section.show_heading !== false,
  );
  const adsSections = visibleHeadingSections
    .filter((section) => section.section_type.startsWith('ads_'))
    .map((section) => ({ ...section, name: section.heading || section.name }));
  const featuredCardSections = visibleHeadingSections
    .filter((section) => section.section_type === 'cards')
    .map((section) => ({ ...section, name: section.heading || section.name }));
  const offerSections = visibleHeadingSections
    .filter((section) => section.section_type === 'offers')
    .map((section) => ({ ...section, name: section.heading || section.name }));

  return [
    ...sections.filter((section) => section.section_type === 'categories'),
    ...adsSections,
    ...featuredCardSections,
    ...offerSections,
  ];
}
