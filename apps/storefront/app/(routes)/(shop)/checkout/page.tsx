
import { AppRoutes } from '@/constants/appRoues';
import { permanentRedirect } from 'next/navigation';

const CheckoutPage = () => {
  permanentRedirect(AppRoutes.checkoutCart);
};

export default CheckoutPage;
