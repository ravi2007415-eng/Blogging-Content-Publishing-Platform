import React, { useState, useContext, useEffect, useCallback } from 'react';
import { EventCard } from '../components/EventCard';
import { eventApi } from '../api/eventApi';
import { CategoryContext } from '../context/CategoryContext';
import { Calendar, Search, PlusCircle, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export const EventsPage = () => {
  const { categories } = useContext(CategoryContext);
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventApi.getEvents();
      setEventsList(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load events from the server.');
      setEventsList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = eventsList.filter((event) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !query ||
      (event.title || '').toLowerCase().includes(query) ||
      (event.description || '').toLowerCase().includes(query) ||
      (event.location || '').toLowerCase().includes(query);

    const matchesCat =
      selectedCategory === 'ALL' ||
      (event.categoryName || '').toLowerCase() === selectedCategory.toLowerCase();

    const matchesStatus =
      selectedStatus === 'ALL' ||
      (event.status || '').toLowerCase() === selectedStatus.toLowerCase();

    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div className="page-container events-page-container space-y-6">

      {/* Hero Banner Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider">
            <Calendar size={13} className="animate-pulse" />
            <span>Keryx Events Hub</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 leading-tight">
            Upcoming Tech Summits, Workshops &amp; Campus Events
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Discover upcoming developer conferences, AI workshops, distributed systems bootcamps, and hackathons.
          </p>

          <div className="pt-2">
            <Link to="/write" state={{ contentType: 'EVENT' }} className="btn btn-primary inline-flex items-center gap-2">
              <PlusCircle size={16} />
              <span>Publish Event</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search events by title, location, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              className="input-field text-xs font-semibold py-2.5 pr-8 cursor-pointer"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <select
              className="input-field text-xs font-semibold py-2.5 pr-8 cursor-pointer"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="ONGOING">Live Now</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <button
            type="button"
            onClick={fetchEvents}
            className="btn btn-outline btn-xs inline-flex items-center gap-1.5"
            title="Refresh events"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Events Display Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles size={20} className="text-blue-600" />
            <span>Scheduled Events ({filteredEvents.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl text-center py-16 shadow-sm">
            <Loader2 size={36} className="mx-auto text-blue-600 animate-spin mb-3" />
            <p className="text-sm text-slate-500">Loading events...</p>
          </div>
        ) : error ? (
          <div className="bg-white border border-rose-200 rounded-2xl text-center py-16 shadow-sm">
            <Calendar size={44} className="mx-auto text-rose-300 mb-3" />
            <h3 className="text-lg font-bold text-slate-900">Unable to load events</h3>
            <p className="text-rose-600 text-sm mt-1">{error}</p>
            <button type="button" onClick={fetchEvents} className="btn btn-primary mt-4">
              Try Again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl text-center py-16 shadow-sm">
            <Calendar size={48} className="mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-slate-900">
              {eventsList.length === 0 ? 'No events scheduled yet' : 'No events found matching your criteria'}
            </h3>
            <p className="text-slate-500 text-sm mt-1">
              {eventsList.length === 0
                ? 'Be the first to publish an upcoming event from the Author Studio.'
                : 'Try adjusting your category filters or search terms.'}
            </p>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
