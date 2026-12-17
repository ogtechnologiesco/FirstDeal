export interface View {
  html: string;
  mount?: (root: HTMLElement) => void;
}
