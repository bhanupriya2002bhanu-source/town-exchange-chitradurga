export type Status = "pending" | "approved" | "rejected";
export type ListingCategory = "cars"|"bikes"|"cycles"|"mobiles"|"clothes"|"furniture"|"electronics"|"others";

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  role: "user" | "admin";
  verified_farmer: boolean;
};

export type Listing = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: ListingCategory;
  price: number | null;
  location_area: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  image_urls: string[];
  status: Status;
  created_at: string;
};

export type Property = {
  id: string;
  user_id: string;
  deal_type: "rent"|"sale";
  property_type: "house"|"room"|"pg"|"plot";
  title: string;
  description: string | null;
  amount: number | null;
  location_area: string | null;
  contact_phone: string | null;
  image_urls: string[];
  status: Status;
  created_at: string;
};

export type FarmPost = {
  id: string;
  user_id: string;
  product: "rice"|"ragi"|"millets"|"veg"|"fruits"|"other";
  title: string;
  description: string | null;
  price_per_kg: number | null;
  quantity: string | null;
  harvest_date: string | null;
  location_area: string | null;
  contact_phone: string | null;
  image_urls: string[];
  video_url: string | null;
  status: Status;
  created_at: string;
};
