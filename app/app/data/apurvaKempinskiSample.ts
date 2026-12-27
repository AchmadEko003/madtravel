import type { LiteApiHotelsListResponse, LiteApiListRateOverlay } from '~/types/liteapi'

export const apurvaKempinskiListResponse: LiteApiHotelsListResponse = {
  data: [
    {
      id: 'lp18db52',
      primaryHotelId: null,
      name: 'The Apurva Kempinski Bali',
      hotelDescription: '<p><strong>Luxurious Stay in Nusa Dua</strong><br>Surrounded by lush greenery with ocean views, The Apurva Kempinski Bali offers a serene escape. The elegantly decorated units feature modern amenities and private balconies overlooking either the garden or ocean. Some units even boast a private pool for the ultimate relaxation.</p><p><strong>Unwind and Indulge</strong><br>Relax by the 60-metre outdoor swimming pool or pamper yourself at the on-site spa. Indulge in a variety of local and international dishes at Pala Restaurant, or enjoy light bites at Selasar Deli. With family-friendly activities and facilities, both adults and children can have a memorable stay.</p><p><strong>Concierge Assistance and Convenient Location</strong><br>Let the concierge team enhance your stay with airport transfers, restaurant reservations, and local excursions. Explore the nearby Bali National Golf Club or Bali Collection. Don\'t miss the chance to experience the art gallery on-site.</p><p>Book your luxurious stay at The Apurva Kempinski Bali now for an unforgettable experience!</p>',
      hotelTypeId: 206,
      chainId: 1629,
      chain: 'Kempinski',
      currency: 'IDR',
      country: 'id',
      city: 'Nusa Dua',
      latitude: -8.828315,
      longitude: 115.215229,
      address: 'Jalan Raya Nusa Dua Selatan',
      zip: '80361',
      main_photo: 'https://static.cupid.travel/hotels/543683992.jpg',
      thumbnail: 'https://static.cupid.travel/hotels/thumbnail/543683992.jpg',
      stars: 5,
      rating: 9.4,
      reviewCount: 3348,
      facilityIds: [
        492, 47, 107, 2, 46, 16, 109, 11, 301, 8,
        3, 5, 20, 15, 14, 48, 22, 91, 17, 51,
        7, 81, 78, 12, 25, 6, 75, 56, 69, 10,
        55, 54, 27, 53, 52, 108, 104, 118, 158, 140,
        146, 124, 185, 173, 111, 172, 147, 144, 168, 220,
        203, 221, 210, 209, 200, 258, 226, 257, 254, 302,
        304, 450, 451, 449, 462, 461, 425, 459, 467, 422,
        453, 454, 423, 486, 418, 485, 487, 420, 410
      ],
      accessibilityAttributes: {
        attributes: null,
        showerChair: null,
        entranceType: null,
        petFriendly: '',
        rampAngle: 0,
        rampLength: 0,
        entranceDoorWidth: 0,
        roomMaxGuestsNumber: 0,
        distanceFromTheElevatorToTheAccessibleRoom: 0
      },
      deletedAt: null
    }
  ],
  hotelIds: ['lp18db52'],
  total: 60384
}

export const apurvaKempinskiListRates: Record<string, LiteApiListRateOverlay> = {
  lp18db52: {
    basePrice: 5450000,
    originalBasePrice: 6350000,
    roomHighlight: 'Grand Deluxe • Ocean View',
    cancellationPolicy: 'Pembatalan Gratis'
  }
}
