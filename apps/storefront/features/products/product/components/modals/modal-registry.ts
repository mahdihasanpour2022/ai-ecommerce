import { GuestCommentModal } from './comment/guest-comment-modal';
import { GUEST_COMMENT_MODAL_NAME } from './comment/guest-comment-modal-controller';
import { UserCommentModal } from './comment/user-comment-modal';
import { USER_COMMENT_MODAL_NAME } from './comment/user-comment-modal-controller';
import { GuestFavoriteModal } from './favorite/guest-favorite-modal';
import { GUEST_FAVORITE_MODAL_NAME } from './favorite/guest-favorite-modal-controller';
import { GuestShopCartModal } from './shopCart/guest-shop-cart-modal';
import { GUEST_SHOP_CART_MODAL_NAME } from './shopCart/guest-shop-cart-modal-controller';

export const productModalRegistrations = [
  { name: GUEST_FAVORITE_MODAL_NAME, component: GuestFavoriteModal },
  { name: GUEST_COMMENT_MODAL_NAME, component: GuestCommentModal },
  { name: GUEST_SHOP_CART_MODAL_NAME, component: GuestShopCartModal },
  { name: USER_COMMENT_MODAL_NAME, component: UserCommentModal },
] as const;
