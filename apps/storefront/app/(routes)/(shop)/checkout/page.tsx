
import { permanentRedirect } from 'next/navigation';

const CheckoutPage = () => {
  permanentRedirect('/checkout/cart');
};

export default CheckoutPage;
