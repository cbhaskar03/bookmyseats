import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Clock3, Film, IndianRupee, QrCode } from "lucide-react";

const moviesData = [
  {
    id: 1,
    title: "DHURANDHAR 2",
    language: "Hindi",
    genre: "Action, Thriller",
    duration: "3h 49m",
    price: 180,
    poster: "https://img.youtube.com/vi/CN0lNff-zm0/maxresdefault.jpg",
    timings: ["10:00 AM", "1:30 PM", "6:30 PM", "10:00 PM"],
  },
  {
    id: 2,
    title: "Youth",
    language: "Telugu",
    genre: "Comedy, Drama",
    duration: "2h 49m",
    price: 250,
    poster:
      "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/youth-et00485590-1770616504.jpg",
    timings: ["9:00 AM", "12:30 PM", "3:30 PM", "7:00 PM"],
  },
  {
    id: 3,
    title: "Love mocktail 3",
    language: "Kannada",
    genre: "Family, Drama",
    duration: "2h 49m",
    price: 220,
    poster: "https://en-images.kinorium.com/movie/1080/12739687.jpg?1768200794",
    timings: ["11:00 AM", "2:00 PM", "6:00 PM", "9:15 PM"],
  },
  {
    id: 4,
    title: "Ustaad Bhagat Singh",
    language: "Telugu",
    genre: "Sci-Fi, Action",
    duration: "2h 30m",
    price: 280,
    poster:
      "https://tse3.mm.bing.net/th/id/OIF.DBrXbTDWcAGnrfONaXN1ng?rs=1&pid=ImgDetMain&o=7&rm=3",
    timings: ["10:30 AM", "1:45 PM", "5:15 PM", "8:45 PM"],
  },
];

const rows = ["A", "B", "C", "D", "E", "F"];
const cols = [1, 2, 3, 4, 5, 6, 7, 8];

const initialBookedSeats = {
  1: ["A3", "A4", "B5", "D2"],
  2: ["A1", "C4", "E7"],
  3: ["B2", "B3", "F6"],
  4: ["C1", "C2", "D7", "E5"],
};

function createSeatMap(movieId, extraBooked = []) {
  const booked = new Set([...(initialBookedSeats[movieId] || []), ...extraBooked]);
  const map = [];
  for (const row of rows) {
    for (const col of cols) {
      const seat = `${row}${col}`;
      map.push({ id: seat, booked: booked.has(seat) });
    }
  }
  return map;
}

export default function BookMySeatsApp() {
  const [page, setPage] = useState("home");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [paymentDone, setPaymentDone] = useState(false);
  const [allBookedSeats, setAllBookedSeats] = useState(initialBookedSeats);

  const seatMap = useMemo(() => {
    if (!selectedMovie) return [];
    return createSeatMap(selectedMovie.id, allBookedSeats[selectedMovie.id] || []);
  }, [selectedMovie, allBookedSeats]);

  const totalPrice = selectedMovie ? selectedSeats.length * selectedMovie.price : 0;

  // Dynamic UPI QR code
  const upiId = "cbhaskar2005@okicici";
  const payeeName = "Bhaskar";

  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(
    payeeName
  )}&am=${totalPrice}&cu=INR`;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
    upiLink
  )}`;

  const openMovie = (movie) => {
    setSelectedMovie(movie);
    setSelectedTime("");
    setSelectedSeats([]);
    setCustomerName("");
    setPaymentDone(false);
    setPage("details");
  };

  const toggleSeat = (seatId, booked) => {
    if (booked) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const handleProceedPayment = () => {
    if (!selectedTime || selectedSeats.length === 0 || !customerName.trim()) return;
    setPage("payment");
  };

  const handlePaymentSuccess = () => {
    if (!selectedMovie) return;
    setAllBookedSeats((prev) => ({
      ...prev,
      [selectedMovie.id]: [...(prev[selectedMovie.id] || []), ...selectedSeats],
    }));
    setPaymentDone(true);
    setPage("success");
  };

  const resetToHome = () => {
    setPage("home");
    setSelectedMovie(null);
    setSelectedTime("");
    setSelectedSeats([]);
    setCustomerName("");
    setPaymentDone(false);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <div>
            <h1 className="text-2xl font-black tracking-wide text-red-500">bookmyseats</h1>
            <p className="text-sm text-neutral-400">Movie ticket booking website</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="border-white/20 bg-transparent text-white"
              onClick={resetToHome}
            >
              Home
            </Button>
          </div>
        </div>
      </header>

      {page === "home" && (
        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
          <div className="mb-8 rounded-3xl border border-white/10 bg-gradient-to-r from-red-600/20 to-neutral-900 p-6">
            <h2 className="mb-2 text-3xl font-bold">Now Showing</h2>
            <p className="text-neutral-300">
              Select a movie, choose your show time, pick seats, pay by QR, and confirm booking.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {moviesData.map((movie) => (
              <motion.div key={movie.id} whileHover={{ y: -6 }}>
                <Card className="overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 text-white shadow-2xl">
                  <img src={movie.poster} alt={movie.title} className="h-72 w-full object-cover" />
                  <CardContent className="space-y-3 p-4">
                    <div>
                      <h3 className="text-xl font-bold">{movie.title}</h3>
                      <p className="text-sm text-neutral-400">{movie.genre}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-red-500/20 text-red-300">{movie.language}</Badge>
                      <Badge className="bg-white/10 text-white">{movie.duration}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-sm text-neutral-300">
                        <IndianRupee className="h-4 w-4" /> {movie.price}/ticket
                      </span>
                      <Button
                        className="rounded-xl bg-red-600 hover:bg-red-700"
                        onClick={() => openMovie(movie)}
                      >
                        Book Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </main>
      )}

      {page === "details" && selectedMovie && (
        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
          <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
            <Card className="overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 text-white">
              <img src={selectedMovie.poster} alt={selectedMovie.title} className="h-96 w-full object-cover" />
              <CardContent className="space-y-4 p-5">
                <h2 className="text-3xl font-bold">{selectedMovie.title}</h2>
                <div className="space-y-2 text-neutral-300">
                  <p className="flex items-center gap-2"><Film className="h-4 w-4" /> {selectedMovie.genre}</p>
                  <p className="flex items-center gap-2"><Clock3 className="h-4 w-4" /> {selectedMovie.duration}</p>
                  <p className="flex items-center gap-2"><IndianRupee className="h-4 w-4" /> {selectedMovie.price} per ticket</p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="rounded-3xl border border-white/10 bg-neutral-900 text-white">
                <CardContent className="p-5">
                  <h3 className="mb-4 text-2xl font-semibold">Select Show Time</h3>
                  <div className="flex flex-wrap gap-3">
                    {selectedMovie.timings.map((time) => (
                      <Button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`rounded-xl ${
                          selectedTime === time
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border border-white/10 bg-neutral-900 text-white">
                <CardContent className="p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-2xl font-semibold">Choose Seats</h3>
                    <div className="flex items-center gap-4 text-sm text-neutral-300">
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded bg-white/10" /> Available
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded bg-red-600" /> Selected
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded bg-neutral-600" /> Booked
                      </div>
                    </div>
                  </div>

                  <div className="mb-5 rounded-xl bg-white/5 p-3 text-center text-sm tracking-[0.4em] text-neutral-300">
                    SCREEN
                  </div>

                  <div className="space-y-2">
                    {rows.map((row) => (
                      <div key={row} className="flex items-center gap-2">
                        <div className="w-6 text-sm font-bold text-neutral-400">{row}</div>
                        <div className="grid flex-1 grid-cols-8 gap-2">
                          {cols.map((col) => {
                            const seatId = `${row}${col}`;
                            const seat = seatMap.find((s) => s.id === seatId);
                            const isSelected = selectedSeats.includes(seatId);
                            const isBooked = seat?.booked;

                            return (
                              <button
                                key={seatId}
                                onClick={() => toggleSeat(seatId, isBooked)}
                                className={`rounded-lg p-2 text-xs font-semibold transition ${
                                  isBooked
                                    ? "cursor-not-allowed bg-neutral-600 text-neutral-300"
                                    : isSelected
                                    ? "bg-red-600 text-white"
                                    : "bg-white/10 text-white hover:bg-white/20"
                                }`}
                              >
                                {seatId}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border border-white/10 bg-neutral-900 text-white">
                <CardContent className="space-y-4 p-5">
                  <h3 className="text-2xl font-semibold">Booking Details</h3>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                    className="border-white/10 bg-white/5 text-white placeholder:text-neutral-500"
                  />
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-2xl bg-white/5 p-4">
                      <p className="text-sm text-neutral-400">Selected Time</p>
                      <p className="text-lg font-semibold">{selectedTime || "Not selected"}</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <p className="text-sm text-neutral-400">Selected Seats</p>
                      <p className="text-lg font-semibold">
                        {selectedSeats.length ? selectedSeats.join(", ") : "None"}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <p className="text-sm text-neutral-400">Tickets</p>
                      <p className="text-lg font-semibold">{selectedSeats.length}</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <p className="text-sm text-neutral-400">Total Price</p>
                      <p className="text-lg font-semibold">₹{totalPrice}</p>
                    </div>
                  </div>
                  <Button
                    className="w-full rounded-2xl bg-red-600 py-6 text-lg hover:bg-red-700"
                    onClick={handleProceedPayment}
                  >
                    Proceed to Payment
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      )}

      {page === "payment" && selectedMovie && (
        <main className="mx-auto max-w-3xl px-4 py-10 md:px-8">
          <Card className="rounded-[32px] border border-white/10 bg-neutral-900 text-white shadow-2xl">
            <CardContent className="space-y-6 p-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/20">
                <QrCode className="h-10 w-10 text-red-400" />
              </div>

              <div>
                <h2 className="text-3xl font-bold">Scan and Pay</h2>
                <p className="mt-2 text-neutral-400">
                  Scan this QR. The exact amount shown below will open automatically in the payment app.
                </p>
              </div>

              <div className="mx-auto w-full max-w-sm rounded-3xl bg-white p-6 text-black">
                <div className="mb-4 flex items-center justify-center">
                  <img
                    src={qrUrl}
                    alt="Payment QR"
                    className="h-56 w-56 rounded-xl"
                  />
                </div>
                <p className="text-sm text-neutral-600">
                  UPI ID: {upiId}
                </p>
              </div>

              <div className="grid gap-3 rounded-3xl bg-white/5 p-5 text-left md:grid-cols-2">
                <div>
                  <p className="text-sm text-neutral-400">Movie</p>
                  <p className="font-semibold">{selectedMovie.title}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Show Time</p>
                  <p className="font-semibold">{selectedTime}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Seats</p>
                  <p className="font-semibold">{selectedSeats.join(", ")}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Amount</p>
                  <p className="font-semibold">₹{totalPrice}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Booked By</p>
                  <p className="font-semibold">{customerName}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button
                  className="rounded-2xl bg-white/10 text-white hover:bg-white/20"
                  onClick={() => setPage("details")}
                >
                  Back
                </Button>
                <Button
                  className="rounded-2xl bg-green-600 hover:bg-green-700"
                  onClick={handlePaymentSuccess}
                >
                  I Have Paid
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      )}

      {page === "success" && selectedMovie && paymentDone && (
        <main className="mx-auto max-w-3xl px-4 py-10 md:px-8">
          <Card className="rounded-[32px] border border-green-500/20 bg-neutral-900 text-white shadow-2xl">
            <CardContent className="space-y-6 p-8 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-500/20">
                <CheckCircle2 className="h-12 w-12 text-green-400" />
              </div>

              <div>
                <h2 className="text-4xl font-bold">Payment Successful</h2>
                <p className="mt-2 text-neutral-300">
                  Your booking has been confirmed and the selected seats are now blocked under your name.
                </p>
              </div>

              <div className="grid gap-4 rounded-3xl bg-white/5 p-5 text-left md:grid-cols-2">
                <div>
                  <p className="text-sm text-neutral-400">Customer Name</p>
                  <p className="font-semibold">{customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Movie</p>
                  <p className="font-semibold">{selectedMovie.title}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Show Time</p>
                  <p className="font-semibold">{selectedTime}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Seats</p>
                  <p className="font-semibold">{selectedSeats.join(", ")}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Amount Paid</p>
                  <p className="font-semibold">₹{totalPrice}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Status</p>
                  <p className="font-semibold text-green-400">Booked Successfully</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button className="rounded-2xl bg-red-600 hover:bg-red-700" onClick={resetToHome}>
                  Book Another Movie
                </Button>
                <Button
                  className="rounded-2xl bg-white/10 text-white hover:bg-white/20"
                  onClick={() => setPage("details")}
                >
                  View Blocked Seats
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      )}

      <footer className="border-t border-white/10 py-6 text-center text-sm text-neutral-500">
        bookmyseats • Microproject demo for movie ticket booking
      </footer>
    </div>
  );
}