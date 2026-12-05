import { AddressList } from "./subsets/addressList";
import { ShoppingPaymentDetails } from "./subsets/shoppingPaymentDetails";

export const Shopping = () => {
  return (
     <section className="mx-auto w-full max-w-7xl px-6 pt-16 pb-5 sm:px-12 sm:pt-8 lg:px-24 2xl:px-36">
          <div className="relative grid gap-5 lg:grid-cols-3 lg:items-start">
            <AddressList  />
            <ShoppingPaymentDetails  />
          </div>
        </section>
  );
};

