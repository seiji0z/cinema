/**
 * JSDoc Type Definitions for SM Cinema Domain Models
 * No runtime code.
 */

/**
 * @typedef {Object} Movie
 * @property {string} id
 * @property {string} title
 * @property {"now" | "soon"} status
 * @property {string} rating
 * @property {string[]} genres
 * @property {number | null} runtimeMinutes
 * @property {string} synopsis
 * @property {string} releaseDate
 * @property {string[]} hallTypes
 * @property {string} posterUrl
 * @property {string} stillUrl
 * @property {string | null} trailerUrl
 */

/**
 * @typedef {Object} Hall
 * @property {string} id
 * @property {string} name
 * @property {string} type
 */

/**
 * @typedef {Object} Cinema
 * @property {string} id
 * @property {string} name
 * @property {string} area
 * @property {string} address
 * @property {string} region
 * @property {boolean} isMetroManila
 * @property {number} lat
 * @property {number} lng
 * @property {Hall[]} halls
 * @property {string[]} movieIds
 * @property {number} [distanceKm]
 */

/**
 * @typedef {Object} Showtime
 * @property {string} id
 * @property {string} cinemaId
 * @property {string} movieId
 * @property {string} date
 * @property {string} time
 * @property {string} hallId
 * @property {string} hallName
 * @property {string} hallType
 * @property {string} formatLabel
 * @property {number} price
 * @property {number} seatsLeft
 * @property {number} capacity
 * @property {"available" | "few" | "soldout" | "past"} status
 */

/**
 * @typedef {Object} ShowtimeGroup
 * @property {string} hallId
 * @property {string} hallName
 * @property {string} hallType
 * @property {string} formatLabel
 * @property {number} price
 * @property {Showtime[]} showtimes
 */

/**
 * @typedef {Object} SeatItem
 * @property {string} id
 * @property {string} row
 * @property {number} number
 * @property {"available" | "unavailable"} status
 */

/**
 * @typedef {Object} SeatMap
 * @property {string} showtimeId
 * @property {string} hallType
 * @property {{ rows: string[], sections: number[] }} layout
 * @property {SeatItem[]} seats
 */

/**
 * @typedef {Object} BookingTotals
 * @property {number} subtotal
 * @property {number} discount
 * @property {number} bookingFee
 * @property {number} total
 */

/**
 * @typedef {Object} BookingPayment
 * @property {"card" | "gcash" | "maya"} method
 * @property {string} [brand]
 * @property {string} [last4]
 * @property {string} label
 */

/**
 * @typedef {Object} Booking
 * @property {string} reference
 * @property {string} createdAt
 * @property {Pick<Movie, "id" | "title" | "rating" | "runtimeMinutes" | "posterUrl" | "synopsis">} movie
 * @property {Pick<Cinema, "id" | "name" | "area" | "address">} cinema
 * @property {Pick<Showtime, "id" | "date" | "time" | "hallId" | "hallName" | "hallType" | "formatLabel">} showtime
 * @property {string[]} seatIds
 * @property {BookingTotals} totals
 * @property {{ email: string, mobile: string }} contact
 * @property {BookingPayment} payment
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} firstName
 * @property {string} lastName
 */

/**
 * @typedef {Object} Promo
 * @property {string} code
 * @property {"percent" | "flat"} type
 * @property {number} value
 * @property {string} description
 */

export {};
