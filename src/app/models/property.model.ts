
export interface PropertyLocation {
  area: string;
  city: string;
  country: string;
  postcode_area?: string;
  coordinates?: {
    type: string;
    coordinates: number[];
  };
}

export interface PropertyDetails {
  bedrooms: number;
  bathrooms: number;
  floor_area_sqm: number;
  floor_number?: number;
  furnished: boolean;
}

export interface PropertyListing {
  property_id: string;
  property_name: string;
  property_type: string;
  property_status: string;

  location: PropertyLocation;
  property_details: PropertyDetails;

  amenities?: string[];
  features?: Record<string, unknown>;
  data_source?: string;
}

export interface PropertyApiResponse {
  page: number;
  page_size: number;
  status: string;
  total_properties: number;
  properties: PropertyListing[];
}

export interface PropertyDetailResponse {
  status: string;
  property: PropertyListing;
}
