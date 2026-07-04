export interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  coverUrl: string | null;
  fileUrl: string | null;
  fileName: string | null;
  hostId: number | null;
  createdAt: string;
}
