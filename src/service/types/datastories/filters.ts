export interface DataStoriesFilterState {
  /** Selected `theme` ids; empty means every theme. */
  temas: string[];
  /** Selected view-range ids (`DATA_STORIES_VIEW_RANGES`); empty means any count. */
  vistas: string[];
}
