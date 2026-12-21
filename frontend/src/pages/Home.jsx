import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  ArrowRight,
  LogOut,
  RefreshCw,
  CalendarDays,
  Users,
  CheckCircle,
  ChevronLeft,
  Play,
  X
} from "lucide-react";
import { getDestinations, getPackages, createBooking, getMyBookings } from "../services/api";
import { useAuth } from "../context/AuthContext";

const fallbackImage = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200";

function getList(response) {
  const body = response?.data;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body?.destinations)) return body.destinations;
  if (Array.isArray(body?.packages)) return body.packages;
  if (Array.isArray(body?.results)) return body.results;
  return [];
}

function imageOf(item) {
  return item?.image || item?.imageUrl || item?.coverImage || fallbackImage;
}

function priceOf(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(Number(value || 0));
}

const emptyTraveller = () => ({
  fullName: "", age: "", gender: "Prefer not to say", email: "", phone: ""
});

export default function Home() {
  const { logout, user } = useAuth();
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [bookingMode, setBookingMode] = useState(false);
  const [travelDate, setTravelDate] = useState("");
  const [travellers, setTravellers] = useState([emptyTraveller()]);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [showMyTrips, setShowMyTrips] = useState(false);
  const [myTrips, setMyTrips] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(false);
  const [tripsError, setTripsError] = useState("");
  const [expandedTrip, setExpandedTrip] = useState(null);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [destinationResponse, packageResponse] = await Promise.all([
        getDestinations(), getPackages()
      ]);
      setDestinations(getList(destinationResponse));
      setPackages(getList(packageResponse));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Unable to load travel data. Check the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const filteredDestinations = useMemo(() => {
    const term = search.trim().toLowerCase();
    return destinations.filter(item =>
      `${item.name || ""} ${item.country || ""} ${item.region || ""}`.toLowerCase().includes(term)
    );
  }, [destinations, search]);

  const categories = ["All", ...new Set(packages.map(item => item.category).filter(Boolean))];
  const filteredPackages = packages.filter(item => category === "All" || item.category === category);
  const totalPrice = Number(selectedPackage?.price || 0) * travellers.length;
  const today = new Date().toLocaleDateString("en-CA");

  function openPackage(item) {
    setSelectedPackage(item);
    setBookingMode(false);
    setBookingError("");
    setConfirmation(null);
    setTravelDate("");
    setTravellers([emptyTraveller()]);
  }


  function openDestination(item) {
    setSelectedDestination(item);
    setSearch("");
  }

  function closeDestination() {
    setSelectedDestination(null);
  }
  function updateTraveller(index, field, value) {
    setTravellers(current => current.map((traveller, i) =>
      i === index ? { ...traveller, [field]: value } : traveller
    ));
  }

  function addTraveller() {
    if (travellers.length < 20) setTravellers(current => [...current, emptyTraveller()]);
  }

  function removeTraveller(index) {
    if (travellers.length > 1) {
      setTravellers(current => current.filter((_, i) => i !== index));
    }
  }

  async function submitBooking(event) {
    event.preventDefault();
    setBookingError("");

    if (!travelDate || travelDate < today) {
      setBookingError("Please select a valid travel date.");
      return;
    }

    for (let i = 0; i < travellers.length; i++) {
      const t = travellers[i];
      if (!t.fullName.trim() || !t.age || Number(t.age) < 1 || Number(t.age) > 120) {
        setBookingError(`Please enter a valid name and age for traveller ${i + 1}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await createBooking({
        packageId: selectedPackage._id,
        travelDate,
        travellers: travellers.map(t => ({
          ...t,
          age: Number(t.age)
        }))
      });

      setConfirmation(response.data.booking);
      setBookingMode(false);
    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
        "Booking could not be completed. Please check your login and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function openMyTrips() {
    setShowMyTrips(true);
    setTripsLoading(true);
    setTripsError("");
    setExpandedTrip(null);

    try {
      const response = await getMyBookings();
      setMyTrips(response.data.bookings || []);
    } catch (err) {
      console.error("My Trips error:", err);
      setTripsError(
        err.response?.data?.message ||
        "Unable to load your bookings. Please log in again and retry."
      );
    } finally {
      setTripsLoading(false);
    }
  }

  function closeMyTrips() {
    setShowMyTrips(false);
    setExpandedTrip(null);
  }

  function closeModal() {
    setSelectedPackage(null);
    setBookingMode(false);
    setConfirmation(null);
  }
  const scrollToDestinations = (event) => {
    event.preventDefault();
    document.getElementById("destinations")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <main className="travora-api-page">
      <nav className="travora-api-nav">
        <a className="travora-api-logo" href="#home">TRAVORA<span>.</span></a>
        <div className="travora-api-navlinks">
          <a href="#destinations">Destinations</a>
          <a href="#packages">Packages</a>
          <button className="travora-api-logout" onClick={openMyTrips}>My Trips</button>
          <span className="travora-api-user">{user?.name || user?.fullName || "Traveller"}</span>
          <button className="travora-api-logout" onClick={logout}><LogOut size={16} /> Logout</button>
        </div>
      </nav>

      <section className="travora-api-hero" id="home">
        <div className="travora-api-hero-content">
          <p className="travora-api-eyebrow">DISCOVER THE EXTRAORDINARY</p>
          <h1>Travel beyond<br /><em>the ordinary.</em></h1>
          <p className="travora-api-hero-text">Curated journeys. Extraordinary destinations. Memories that last forever.</p>
          <a className="travora-api-primary" href="#destinations" onClick={scrollToDestinations}>Explore destinations <ArrowRight size={17} /></a>
        </div>
      </section>

      <section className="travora-api-section" id="destinations">
        <div className="travora-api-section-heading">
          <div>
            <p className="travora-api-eyebrow">FIND YOUR NEXT ESCAPE</p>
            <h2>Explore destinations</h2>
            <p>Discover places worth travelling for.</p>
          </div>
          <div className="travora-api-search">
            <Search size={18} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search destinations..." />
          </div>
        </div>

        {loading ? <p className="travora-api-message">Loading destinations...</p> :
         error ? <div className="travora-api-message travora-api-error"><p>{error}</p><button onClick={loadData}><RefreshCw size={16} /> Try again</button></div> :
         filteredDestinations.length === 0 ? <p className="travora-api-message">No destinations found.</p> :
         <div className="travora-api-destination-grid">
           {filteredDestinations.map(item => (
             <article className="travora-api-destination-card" key={item._id || item.name} role="button" tabIndex={0} onClick={() => openDestination(item)} onKeyDown={e => e.key === "Enter" && openDestination(item)}>
               <img src={imageOf(item)} alt={item.name} />
               <div className="travora-api-card-overlay">
                 <span><MapPin size={14} /> {item.country || item.region || "Explore"}</span>
                 <h3>{item.name}</h3>
                 <p>{item.description}</p>
               </div>
             </article>
           ))}
         </div>}
      </section>

      <section className="travora-api-section travora-api-packages" id="packages">
        <div className="travora-api-section-heading">
          <div>
            <p className="travora-api-eyebrow">HANDPICKED FOR YOU</p>
            <h2>Featured journeys</h2>
            <p>Explore our curated travel experiences.</p>
          </div>
        </div>

        <div className="travora-api-filters">
          {categories.map(item => (
            <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>

        {loading ? <p className="travora-api-message">Loading packages...</p> :
         <div className="travora-api-package-grid">
           {filteredPackages.map(item => (
             <article className="travora-api-package-card" key={item._id || item.title}>
               <img src={imageOf(item)} alt={item.title} />
               <div className="travora-api-package-info">
                 <span className="travora-api-category">{item.category || "Journey"}</span>
                 <h3>{item.title}</h3>
                 <p>{item.destination?.name || "Explore destination"}</p>
                 <div className="travora-api-package-bottom">
                   <div><small>Starting from</small><strong>{priceOf(item.price)}</strong></div>
                   <button onClick={() => openPackage(item)} aria-label={`View ${item.title}`}><ArrowRight size={19} /></button>
                 </div>
               </div>
             </article>
           ))}
         </div>}
      </section>

      <footer className="travora-api-footer">
        <a className="travora-api-logo" href="#home">TRAVORA<span>.</span></a>
        <p>Make every journey extraordinary.</p>
        <small>Â© {new Date().getFullYear()} TRAVORA. All rights reserved.</small>
      </footer>

      {selectedDestination && (
        <div className="travora-api-modal-backdrop" onClick={closeDestination}>
          <section className="travora-destination-explorer" role="dialog" aria-modal="true" aria-label={`${selectedDestination.name} destination details`} onClick={e => e.stopPropagation()}>
            <button className="travora-api-modal-close" onClick={closeDestination} aria-label="Close destination details"><X size={22} /></button>

            <div className="travora-destination-hero">
              <img src={imageOf(selectedDestination)} alt={selectedDestination.name} />
              <div className="travora-destination-hero-overlay">
                <span className="travora-api-eyebrow">DISCOVER YOUR NEXT JOURNEY</span>
                <h2>{selectedDestination.name}</h2>
                <p>{selectedDestination.country || selectedDestination.region || "Explore this destination"}</p>
              </div>
            </div>

            <div className="travora-destination-content">
              <p className="travora-api-eyebrow">THE DESTINATION</p>
              <h2>Experience {selectedDestination.name}</h2>
              <p>{selectedDestination.description || `Discover the beauty, culture and unforgettable experiences of ${selectedDestination.name}.`}</p>

              <h3 className="travora-destination-heading">Places worth discovering</h3>
              <div className="travora-destination-places">
                {(() => {
                  const placeSets = {
                    bali: ["Uluwatu Temple", "Tegallalang Rice Terraces", "Nusa Penida", "Ulun Danu Temple"],
                    maldives: ["Male", "Maafushi Island", "Vaadhoo Island", "Banana Reef"],
                    santorini: ["Oia Village", "Fira", "Red Beach", "Imerovigli"],
                    switzerland: ["Swiss Alps", "Lake Lucerne", "Interlaken", "Zermatt"],
                    "swiss alps": ["Matterhorn", "Lake Lucerne", "Interlaken", "Zermatt"],
                    "amalfi coast": ["Positano", "Amalfi Cathedral", "Ravello", "Capri"],
                    kyoto: ["Fushimi Inari Shrine", "Arashiyama Bamboo Grove", "Kinkaku-ji", "Gion"]
                  };
                  const key = (selectedDestination.name || "").toLowerCase();
                  const places = placeSets[key] || ["Local landmarks", "Scenic viewpoints", "Cultural attractions", "Popular experiences"];
                  return places.map((place, index) => (
                    <a className="travora-destination-place" key={place}
                      href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(place + " " + selectedDestination.name)}`}
                      target="_blank" rel="noreferrer">
                      <span className="travora-destination-place-number">0{index + 1}</span>
                      <strong>{place}</strong>
                      <span>View photos</span>
                    </a>
                  ));
                })()}
              </div>

              <h3 className="travora-destination-heading">Travel videos & reels</h3>
              <p>Watch travel videos and discover the famous sights before planning your trip.</p>
              <div className="travora-destination-videos">
  {(() => {
    const videoSets = {
      bali: [
        { id: "x4gBCWDtjF8", title: "Bali Indonesia Travel Guide 4K" },
        { id: "E17phzP0hqA", title: "Best Things To Do in Bali" }
      ],
      maldives: [
        { id: "Ppv-H-_xa9E", title: "Maldives Travel Guide" }
      ],
      santorini: [
        { id: "r6TQegzZ4zA", title: "Santorini Greece Travel Guide 4K" }
      ],
      kyoto: [
        { id: "sk_dMvmLaDU", title: "Kyoto Timeless Beauty in 4K" }
      ],
      switzerland: [
        { id: "1XTvrXLfheI", title: "Switzerland Travel Guide 4K" }
      ],
      "swiss alps": [
        { id: "1XTvrXLfheI", title: "Switzerland Travel Guide 4K" }
      ],
      "amalfi coast": [
        { id: "eC0uxf78KOw", title: "Amalfi Coast Italy 4K" }
      ]
    };

    const key = (selectedDestination.name || "").toLowerCase().trim();
    const videos = videoSets[key] || [];

    return videos.length ? videos.map(video => (
      <div className="travora-destination-video" key={video.id}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}`}
          title={video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
        <strong>{video.title}</strong>
        <small>Travel guide and destination highlights</small>
      </div>
    )) : <p>Travel videos for this destination are being added.</p>;
  })()}
</div><h3 className="travora-destination-heading">Explore {selectedDestination.name} packages</h3>
              <div className="travora-destination-packages">
                {packages.filter(pkg => {
                  const destinationName = typeof pkg.destination === "object"
                    ? pkg.destination?.name
                    : destinations.find(d => d._id === pkg.destination)?.name;
                  return destinationName?.toLowerCase() === selectedDestination.name?.toLowerCase();
                }).map(pkg => (
                  <div className="travora-destination-package" key={pkg._id}>
                    <div>
                      <strong>{pkg.title}</strong>
                      <p>{pkg.durationDays} days | {pkg.category}</p>
                      <b>{priceOf(pkg.price)}</b>
                    </div>
                    <button onClick={() => { closeDestination(); openPackage(pkg); }}>
                      View package <ArrowRight size={16} />
                    </button>
                  </div>
                ))}
                {!packages.some(pkg => {
                  const destinationName = typeof pkg.destination === "object"
                    ? pkg.destination?.name
                    : destinations.find(d => d._id === pkg.destination)?.name;
                  return destinationName?.toLowerCase() === selectedDestination.name?.toLowerCase();
                }) && <p>No packages are currently listed for this destination. Please explore our other journeys.</p>}
              </div>
            </div>
          </section>
        </div>
      )}
      {selectedPackage && (
        <div className="travora-api-modal-backdrop" onClick={closeModal}>
          <section className="travora-booking-modal" role="dialog" aria-modal="true" aria-label="Travel package details" onClick={e => e.stopPropagation()}>
            <button className="travora-api-modal-close" onClick={closeModal}><X size={22} /></button>

            {confirmation ? (
              <div className="travora-booking-confirmation">
                <CheckCircle size={52} />
                <p className="travora-api-eyebrow">YOUR JOURNEY STARTS HERE</p>
                <h2>Booking received!</h2>
                <p>Your booking has been saved successfully.</p>
                <div className="travora-booking-reference">
                  <small>BOOKING REFERENCE</small>
                  <strong>{confirmation.bookingReference}</strong>
                </div>
                <p><strong>Package:</strong> {confirmation.travelPackage?.title || selectedPackage.title}</p>
                <p><strong>Travellers:</strong> {confirmation.travellerCount}</p>
                <p><strong>Total:</strong> {priceOf(confirmation.totalPrice)}</p>
                <p className="travora-booking-note">Status: Pending. Payment has not been collected.</p>
                <button className="travora-booking-submit" onClick={closeModal}>Continue exploring</button>
              </div>
            ) : bookingMode ? (
              <div className="travora-booking-form-wrap">
                <button className="travora-booking-back" onClick={() => { setBookingMode(false); setBookingError(""); }}><ChevronLeft size={16} /> Back to package</button>
                <p className="travora-api-eyebrow">RESERVE YOUR EXPERIENCE</p>
                <h2>Book your journey</h2>
                <p className="travora-booking-subtitle">{selectedPackage.title}</p>

                <form onSubmit={submitBooking}>
                  <label className="travora-booking-label"><CalendarDays size={17} /> Travel date</label>
                  <input className="travora-booking-input" type="date" min={today} value={travelDate} onChange={e => setTravelDate(e.target.value)} required />

                  <div className="travora-booking-traveller-heading">
                    <h3><Users size={18} /> Traveller details</h3>
                    <span>{travellers.length} / 20</span>
                  </div>

                  {travellers.map((traveller, index) => (
                    <div className="travora-booking-traveller" key={index}>
                      <div className="travora-booking-traveller-title">
                        <strong>Traveller {index + 1}</strong>
                        {travellers.length > 1 && <button type="button" onClick={() => removeTraveller(index)}>Remove</button>}
                      </div>
                      <label>Full name</label>
                      <input className="travora-booking-input" value={traveller.fullName} onChange={e => updateTraveller(index, "fullName", e.target.value)} required maxLength={100} placeholder="Enter full name" />
                      <div className="travora-booking-two-columns">
                        <div>
                          <label>Age</label>
                          <input className="travora-booking-input" type="number" min="1" max="120" value={traveller.age} onChange={e => updateTraveller(index, "age", e.target.value)} required placeholder="Age" />
                        </div>
                        <div>
                          <label>Gender</label>
                          <select className="travora-booking-input" value={traveller.gender} onChange={e => updateTraveller(index, "gender", e.target.value)}>
                            <option>Prefer not to say</option>
                            <option>Female</option>
                            <option>Male</option>
                            <option>Other</option>
                          </select>
                        </div>
                      </div>
                      <label>Email (optional)</label>
                      <input className="travora-booking-input" type="email" value={traveller.email} onChange={e => updateTraveller(index, "email", e.target.value)} placeholder="Email address" />
                      <label>Phone (optional)</label>
                      <input className="travora-booking-input" type="tel" value={traveller.phone} onChange={e => updateTraveller(index, "phone", e.target.value)} placeholder="Phone number" />
                    </div>
                  ))}

                  {travellers.length < 20 && <button className="travora-booking-add" type="button" onClick={addTraveller}>+ Add another traveller</button>}

                  <div className="travora-booking-total">
                    <span>{priceOf(selectedPackage.price)} total</span>
                    <strong>{priceOf(totalPrice)}</strong>
                  </div>

                  {bookingError && <p className="travora-booking-error">{bookingError}</p>}
                  <button className="travora-booking-submit" type="submit" disabled={submitting}>
                    {submitting ? "Submitting booking..." : "Confirm booking"}
                  </button>
                  <p className="travora-booking-note">This creates a pending booking. No payment is taken at this stage.</p>
                </form>
              </div>
            ) : (
              <div className="travora-booking-details">
                <img className="travora-booking-cover" src={imageOf(selectedPackage)} alt={selectedPackage.title} />
                <p className="travora-api-eyebrow">{selectedPackage.category || "TRAVEL EXPERIENCE"}</p>
                <h2>{selectedPackage.title}</h2>
                <p>{selectedPackage.description}</p>
                <div className="travora-booking-facts">
                  <span><MapPin size={16} /> {selectedPackage.destination?.name || "Destination"}</span>
                  <span><CalendarDays size={16} /> {selectedPackage.durationDays} days</span>
                  <span><Users size={16} /> {selectedPackage.availableSeats} seats available</span>
                </div>
                <h3 className="travora-booking-section-title">Your itinerary</h3>
                {selectedPackage.itinerary?.length ? (
                  <div className="travora-booking-itinerary">
                    {selectedPackage.itinerary.map((day, index) => (
                      <div className="travora-booking-day" key={day._id || index}>
                        <span>DAY {day.day || index + 1}</span>
                        <div><strong>{day.title}</strong><p>{day.description}</p></div>
                      </div>
                    ))}
                  </div>
                ) : <p>Itinerary details will be provided by the travel agency.</p>}
                <h3 className="travora-booking-section-title">Package inclusions</h3>
                <ul className="travora-booking-inclusions">
                  {(selectedPackage.inclusions || []).map((item, index) => <li key={index}><CheckCircle size={15} /> {item}</li>)}
                </ul>
                <div className="travora-booking-detail-footer">
                  <div><small>Price per traveller</small><strong>{priceOf(selectedPackage.price)}</strong></div>
                  <button className="travora-booking-submit" disabled={!selectedPackage.availableSeats} onClick={() => setBookingMode(true)}>
                    {selectedPackage.availableSeats ? "Book this journey" : "Sold out"} <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
      {showMyTrips && (
        <div className="travora-api-modal-backdrop" onClick={closeMyTrips}>
          <section className="travora-trips-modal" role="dialog" aria-modal="true" aria-label="My Trips" onClick={e => e.stopPropagation()}>
            <button className="travora-api-modal-close" onClick={closeMyTrips}><X size={22} /></button>

            <p className="travora-api-eyebrow">YOUR TRAVEL JOURNEYS</p>
            <h2>My Trips</h2>
            <p className="travora-trips-intro">All your bookings in one place.</p>

            <button className="travora-trips-refresh" onClick={openMyTrips}>
              <RefreshCw size={15} /> Refresh bookings
            </button>

            {tripsLoading ? (
              <p className="travora-api-message">Loading your bookings...</p>
            ) : tripsError ? (
              <div className="travora-api-message travora-api-error">
                <p>{tripsError}</p>
                <button onClick={openMyTrips}>Try again</button>
              </div>
            ) : myTrips.length === 0 ? (
              <div className="travora-trips-empty">
                <CalendarDays size={38} />
                <h3>No bookings yet</h3>
                <p>Your confirmed and pending journeys will appear here.</p>
                <button className="travora-booking-submit" onClick={closeMyTrips}>Explore packages</button>
              </div>
            ) : (
              <div className="travora-trips-list">
                <p className="travora-trips-count">{myTrips.length} booking(s) found</p>

                {myTrips.map(trip => (
                  <article className="travora-trips-card" key={trip._id}>
                    <div className="travora-trips-card-top">
                      <div>
                        <span className="travora-api-category">BOOKING REFERENCE</span>
                        <strong className="travora-trips-reference">{trip.bookingReference}</strong>
                      </div>
                      <span className={`travora-trips-status ${trip.status}`}>
                        {trip.status}
                      </span>
                    </div>

                    <div className="travora-trips-package">
                      {trip.travelPackage?.image && (
                        <img src={trip.travelPackage.image} alt={trip.travelPackage.title} />
                      )}
                      <div>
                        <h3>{trip.travelPackage?.title || "Travel package"}</h3>
                        <p>{trip.travelPackage?.destination?.name || "Destination"}</p>
                      </div>
                    </div>

                    <div className="travora-trips-facts">
                      <div>
                        <small>Travel date</small>
                        <strong>{new Date(trip.travelDate).toLocaleDateString("en-IN", {
                          day: "numeric", month: "short", year: "numeric"
                        })}</strong>
                      </div>
                      <div>
                        <small>Travellers</small>
                        <strong>{trip.travellerCount}</strong>
                      </div>
                      <div>
                        <small>Total amount</small>
                        <strong>{priceOf(trip.totalPrice)}</strong>
                      </div>
                    </div>

                    <button
                      className="travora-trips-details-button"
                      onClick={() => setExpandedTrip(expandedTrip === trip._id ? null : trip._id)}
                    >
                      {expandedTrip === trip._id ? "Hide details" : "View booking details"}
                      <ArrowRight size={15} />
                    </button>

                    {expandedTrip === trip._id && (
                      <div className="travora-trips-expanded">
                        <h4>Traveller information</h4>
                        {(trip.travellers || []).map((traveller, index) => (
                          <div className="travora-trips-traveller" key={traveller._id || index}>
                            <strong>{index + 1}. {traveller.fullName}</strong>
                            <span>Age: {traveller.age} ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· {traveller.gender}</span>
                            {traveller.email && <span>{traveller.email}</span>}
                            {traveller.phone && <span>{traveller.phone}</span>}
                          </div>
                        ))}
                        <p className="travora-booking-note">
                          Booking status: {trip.status}. Payment status is not provided by the current booking system.
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}