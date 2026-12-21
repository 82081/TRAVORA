import dotenv from "dotenv";
import mongoose from "mongoose";
import Destination from "./models/Destination.js";
import TravelPackage from "./models/TravelPackage.js";

dotenv.config();

const destinations = [
  {
    name: "Amalfi Coast",
    country: "Italy",
    region: "Europe",
    description: "Discover the beautiful coastline of Italy, colourful seaside villages, Mediterranean food and unforgettable ocean views.",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=85",
    bestTimeToVisit: "April to October",
    featured: true
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    region: "Europe",
    description: "Experience dramatic mountains, peaceful lakes, scenic rail journeys and charming Alpine villages.",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=85",
    bestTimeToVisit: "June to September",
    featured: true
  },
  {
    name: "Bali",
    country: "Indonesia",
    region: "Asia",
    description: "Explore tropical beaches, green rice terraces, beautiful temples and relaxing island experiences.",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85",
    bestTimeToVisit: "April to October",
    featured: true
  },
  {
    name: "Santorini",
    country: "Greece",
    region: "Europe",
    description: "Enjoy whitewashed architecture, blue domes, sunset views and beautiful Aegean beaches.",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=85",
    bestTimeToVisit: "May to October",
    featured: true
  },
  {
    name: "Maldives",
    country: "Maldives",
    region: "Asia",
    description: "Relax in tropical island resorts with turquoise water, white sand beaches and unforgettable marine experiences.",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=85",
    bestTimeToVisit: "November to April",
    featured: true
  },
  {
    name: "Kyoto",
    country: "Japan",
    region: "Asia",
    description: "Discover Japanese traditions, peaceful gardens, historic temples and beautiful seasonal landscapes.",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85",
    bestTimeToVisit: "March to May",
    featured: false
  }
];

const packageData = [
  {
    title: "Mediterranean Escape",
    destinationName: "Amalfi Coast",
    description: "A memorable Italian coastal holiday featuring seaside towns, local cuisine and beautiful Mediterranean scenery.",
    price: 89999,
    durationDays: 7,
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=85",
    itinerary: [
      { day: 1, title: "Arrival", description: "Arrive and transfer to your hotel." },
      { day: 2, title: "Coastal Discovery", description: "Explore beautiful coastal villages." },
      { day: 3, title: "Local Experience", description: "Enjoy Italian food and local culture." },
      { day: 4, title: "Boat Excursion", description: "Discover the coastline by boat." },
      { day: 5, title: "Free Exploration", description: "Enjoy a relaxed day." },
      { day: 6, title: "Scenic Journey", description: "Explore nearby attractions." },
      { day: 7, title: "Departure", description: "Hotel checkout and departure." }
    ],
    inclusions: ["Accommodation", "Daily breakfast", "Airport transfers"],
    availableSeats: 20,
    featured: true
  },
  {
    title: "Island of Dreams",
    destinationName: "Maldives",
    description: "Experience an island getaway with beautiful beaches, ocean views and relaxing tropical activities.",
    price: 74999,
    durationDays: 5,
    category: "Honeymoon",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=85",
    itinerary: [
      { day: 1, title: "Island Arrival", description: "Transfer to your island resort." },
      { day: 2, title: "Beach Day", description: "Enjoy the beautiful tropical beach." },
      { day: 3, title: "Ocean Adventure", description: "Enjoy optional water activities." },
      { day: 4, title: "Island Relaxation", description: "Relax and explore the resort." },
      { day: 5, title: "Departure", description: "Checkout and return transfer." }
    ],
    inclusions: ["Accommodation", "Breakfast", "Speedboat transfers"],
    availableSeats: 15,
    featured: true
  },
  {
    title: "Mountain Serenity",
    destinationName: "Swiss Alps",
    description: "Discover mountain landscapes, Alpine villages and unforgettable scenic journeys in Switzerland.",
    price: 149999,
    durationDays: 8,
    category: "Adventure",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=85",
    itinerary: [
      { day: 1, title: "Arrival", description: "Arrive in Switzerland." },
      { day: 2, title: "Mountain Views", description: "Explore the Alpine region." },
      { day: 3, title: "Lake Experience", description: "Visit scenic mountain lakes." },
      { day: 4, title: "Village Discovery", description: "Explore traditional villages." },
      { day: 5, title: "Scenic Rail", description: "Enjoy a scenic train journey." },
      { day: 6, title: "Mountain Adventure", description: "Discover mountain attractions." },
      { day: 7, title: "Leisure Day", description: "Enjoy your free day." },
      { day: 8, title: "Departure", description: "Return journey." }
    ],
    inclusions: ["Accommodation", "Breakfast", "Selected transfers"],
    availableSeats: 18,
    featured: true
  },
  {
    title: "Japanese Heritage Trail",
    destinationName: "Kyoto",
    description: "Explore traditional Japanese culture, gardens, temples and historic neighbourhoods.",
    price: 119999,
    durationDays: 6,
    category: "Cultural",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85",
    itinerary: [
      { day: 1, title: "Arrival", description: "Arrive in Kyoto." },
      { day: 2, title: "Temple Discovery", description: "Visit historic temples." },
      { day: 3, title: "Garden Experience", description: "Explore traditional gardens." },
      { day: 4, title: "Culture and Cuisine", description: "Discover Japanese culture." },
      { day: 5, title: "Local Exploration", description: "Explore neighbourhoods." },
      { day: 6, title: "Departure", description: "Return journey." }
    ],
    inclusions: ["Accommodation", "Breakfast", "Guided city tour"],
    availableSeats: 12,
    featured: false
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected.");

    const destinationMap = {};

    for (const item of destinations) {
      const { name, ...data } = item;

      const destination = await Destination.findOneAndUpdate(
        { name, country: data.country },
        { $set: { ...data, name } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );

      destinationMap[name] = destination._id;
      console.log(`Destination ready: ${name}`);
    }

    for (const item of packageData) {
      const { destinationName, ...data } = item;

      const destinationId = destinationMap[destinationName];

      await TravelPackage.findOneAndUpdate(
        { title: data.title },
        { $set: { ...data, destination: destinationId } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );

      console.log(`Package ready: ${data.title}`);
    }

    console.log("\nTRAVORA data seeding completed successfully.");
    console.log(`Destinations: ${destinations.length}`);
    console.log(`Packages: ${packageData.length}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();