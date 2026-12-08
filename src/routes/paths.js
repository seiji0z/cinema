/**
 * Path builders for all application routes.
 */
export const paths = {
  home: () => "/",
  movies: () => "/movies",
  bookingCinema: (movieId = ":movieId") => `/movies/${movieId}/book/cinema`,
  bookingShowtime: (movieId = ":movieId") => `/movies/${movieId}/book/showtime`,
  bookingSeats: (movieId = ":movieId") => `/movies/${movieId}/book/seats`,
  bookingImmersive: (movieId = ":movieId") => `/movies/${movieId}/book/seats/immersive`,
  bookingPayment: (movieId = ":movieId") => `/movies/${movieId}/book/payment`,
  confirmation: (reference = ":reference") => `/booking/confirmation/${reference}`,
  cinemas: () => "/cinemas",
  cinemaDetail: (cinemaId = ":cinemaId") => `/cinemas/${cinemaId}`,
  experiences: () => "/experiences",
  shop: () => "/shop",
  shopCheckout: (giftCardId = ":giftCardId") => `/shop/checkout/${giftCardId}`,
  faqs: () => "/faqs",
  tickets: () => "/tickets",
  purchases: () => "/purchases",
  signIn: () => "/signin",
  signUp: () => "/signup",
};

export default paths;
