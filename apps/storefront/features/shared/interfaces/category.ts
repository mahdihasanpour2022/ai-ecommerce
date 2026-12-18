export interface Category {
  readonly id: string;
  readonly name: string;
  readonly src: string;
  readonly children: Category[];
}
