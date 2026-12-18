export interface Category {
  readonly id: string;
  readonly name: string;
  readonly src: string | null;
  readonly children: Category[];
}
