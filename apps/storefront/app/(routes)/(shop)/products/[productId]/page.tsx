import { AppRoutes } from '@/constants/appRoues';
import { getProductById } from '@/features/products/product/server/get-product-by-id';
import { permanentRedirect } from 'next/navigation';

type ProductPageProps = PageProps<typeof AppRoutes.productByIdPattern>;

const ProductPage = async ({ params }: ProductPageProps) => {
  const { productId } = await params;
  const product = (await getProductById(productId)).singleResult;

  permanentRedirect(AppRoutes.product(productId, product.name));
};

export default ProductPage;
