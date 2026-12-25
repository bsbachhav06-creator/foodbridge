import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { donationApi, aiApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { FoodCategory, StorageCondition } from '../../types';
import { Stepper } from '../../components/reactbits/Stepper';
import {
  Utensils,
  PlusCircle,
  Upload,
  Clock,
  MapPin,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Mic,
  ShieldCheck,
} from 'lucide-react';

export const CreateDonationPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [title, setTitle] = useState('');
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('COOKED_FOOD');
  const [storageCondition, setStorageCondition] = useState<StorageCondition>('ROOM_TEMPERATURE');
  const [description, setDescription] = useState('');
  const [vegetarian, setVegetarian] = useState(true);
  const [allergenInformation, setAllergenInformation] = useState('');
  const [numberOfServings, setNumberOfServings] = useState<number>(30);
  const [estimatedWeightKg, setEstimatedWeightKg] = useState<number>(10.0);

  // Time states: defaults to now, pickup in 15 mins, expiry in 6 hours
  const now = new Date();
  const defaultPrep = new Date(now.getTime() - 30 * 60000).toISOString().slice(0, 16);
  const defaultPickup = new Date(now.getTime() + 15 * 60000).toISOString().slice(0, 16);
  const defaultExpiry = new Date(now.getTime() + 6 * 3600000).toISOString().slice(0, 16);

  const [preparedAt, setPreparedAt] = useState(defaultPrep);
  const [pickupStartTime, setPickupStartTime] = useState(defaultPickup);
  const [expiresAt, setExpiresAt] = useState(defaultExpiry);

  // Location states
  const [pickupAddress, setPickupAddress] = useState(
    user?.organization?.address || '12 Marine Drive, Nariman Point, Mumbai'
  );
  const [latitude, setLatitude] = useState<number>(user?.organization?.latitude || 18.9256);
  const [longitude, setLongitude] = useState<number>(user?.organization?.longitude || 72.8242);
  const [specialInstructions, setSpecialInstructions] = useState('Collect from kitchen dispatch counter.');

  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // AI Quick-Post + Stepper + Human Hygiene Checklist states
  const [quickPrompt, setQuickPrompt] = useState('');
  const [parsingAi, setParsingAi] = useState(false);
  const [listening, setListening] = useState(false);
  const [activeFormStep, setActiveFormStep] = useState(0);
  const [sealChecked, setSealChecked] = useState(false);
  const [tempAllergenChecked, setTempAllergenChecked] = useState(false);

  const handleAiParse = async (textOverride?: string) => {
    const query = (textOverride ?? quickPrompt).trim();
    if (!query) return;
    setParsingAi(true);
    try {
      const res = await aiApi.parseDonation(query);
      if (res.data.success) {
        const p = res.data.data;
        setTitle(p.title);
        setFoodCategory(p.foodCategory);
        setVegetarian(p.vegetarian);
        setNumberOfServings(p.numberOfServings);
        setEstimatedWeightKg(p.estimatedWeightKg);
        setStorageCondition(p.storageCondition);
        setPickupAddress(p.pickupAddress);
        setLatitude(p.latitude);
        setLongitude(p.longitude);
        setDescription(p.description);
        const expDate = new Date(Date.now() + p.expiryHours * 3600000).toISOString().slice(0, 16);
        setExpiresAt(expDate);
        setActiveFormStep(1);
      }
    } catch {
      setError('AI Quick-Post could not parse input. Please verify fields below.');
    } finally {
      setParsingAi(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Voice input requires Chrome or Edge Web Speech API.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    setListening(true);
    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuickPrompt(transcript);
      setListening(false);
      handleAiParse(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        title,
        foodCategory,
        storageCondition,
        description,
        vegetarian,
        allergenInformation,
        numberOfServings: Number(numberOfServings),
        estimatedWeightKg: Number(estimatedWeightKg),
        preparedAt: new Date(preparedAt).toISOString(),
        pickupStartTime: new Date(pickupStartTime).toISOString(),
        expiresAt: new Date(expiresAt).toISOString(),
        pickupAddress,
        latitude: Number(latitude),
        longitude: Number(longitude),
        specialInstructions,
      };

      const res = await donationApi.create(payload);
      if (res.data.success) {
        const createdId = res.data.data.id;

        // If file selected, upload image
        if (selectedFile) {
          try {
            await donationApi.uploadImage(createdId, selectedFile);
          } catch (uploadErr) {
            console.error('Image upload failed but donation was created', uploadErr);
          }
        }

        navigate('/donor/dashboard');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          (err.response?.data?.validationErrors
            ? Object.values(err.response.data.validationErrors).join(', ')
            : 'Failed to create donation. Please check your inputs.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/donor/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#183D29] tracking-tight">
            Post Surplus Food
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Use AI Quick-Post or follow the 3-step hygiene intake for verified NGO pickup.
          </p>
        </div>

        <Stepper
          steps={[
            { id: 'info', label: 'Food Details', caption: 'Category & servings' },
            { id: 'safety', label: 'Safety & Expiry', caption: 'Holding temp & window' },
            { id: 'verify', label: 'Location & Check', caption: 'GPS & human check' },
          ]}
          currentStep={activeFormStep}
          onStepClick={(idx) => setActiveFormStep(idx)}
        />

        {/* AI Quick-Post Assistant Bar */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#183D29] to-[#245B38] text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <Sparkles className="w-4 h-4" />
              AI Quick-Post (Text or Voice)
            </span>
            <span className="text-[11px] text-emerald-100/80">Auto-fills form fields below</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder='e.g. "50 plates hot veg biryani in Bandra, expires in 4 hours"'
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-xs text-white placeholder:text-emerald-100/60 focus:outline-none focus:bg-white/20"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleVoiceInput}
                title="Speak donation details"
                className={`px-3 py-2.5 rounded-xl text-xs font-bold border border-white/25 transition inline-flex items-center gap-1.5 ${
                  listening ? 'bg-rose-600 text-white animate-pulse' : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                {listening ? 'Listening...' : 'Voice'}
              </button>
              <button
                type="button"
                disabled={parsingAi || !quickPrompt.trim()}
                onClick={() => handleAiParse()}
                className="px-4 py-2.5 rounded-xl bg-[#F05A0A] hover:bg-[#d94e07] text-white text-xs font-bold transition disabled:opacity-50"
              >
                {parsingAi ? 'Parsing...' : 'Auto-Fill Form'}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              '60 plates hot veg biryani in Bandra, expires in 4 hours',
              '40 multigrain bread & sandwich boxes in Andheri, room temp 8 hours',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setQuickPrompt(chip);
                  handleAiParse(chip);
                }}
                className="text-[11px] px-2.5 py-1 rounded-full bg-black/20 hover:bg-black/35 text-emerald-100 transition"
              >
                Try: {chip}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 pb-1 border-b border-slate-100">
              Food Overview
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Listing Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                placeholder="e.g. Fresh Vegetable Pulav & Paneer Tikka"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Food Category *
                </label>
                <select
                  value={foodCategory}
                  onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                  className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                >
                  <option value="COOKED_FOOD">Cooked Food / Meals</option>
                  <option value="BAKERY">Bakery & Breads</option>
                  <option value="PACKAGED_FOOD">Packaged Goods</option>
                  <option value="FRUITS_VEGETABLES">Fruits & Vegetables</option>
                  <option value="OTHER">Other Surplus</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Storage Condition *
                </label>
                <select
                  value={storageCondition}
                  onChange={(e) => setStorageCondition(e.target.value as StorageCondition)}
                  className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                >
                  <option value="ROOM_TEMPERATURE">Room Temperature</option>
                  <option value="HOT_HELD">Hot Held (&gt; 60°C)</option>
                  <option value="REFRIGERATED">Refrigerated (&lt; 5°C)</option>
                  <option value="FROZEN">Frozen (&lt; -18°C)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Dietary Classification
                </label>
                <div className="mt-1 flex items-center gap-4 py-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="veg"
                      checked={vegetarian}
                      onChange={() => setVegetarian(true)}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="font-semibold text-emerald-700">Vegetarian</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="veg"
                      checked={!vegetarian}
                      onChange={() => setVegetarian(false)}
                      className="text-rose-600 focus:ring-rose-500"
                    />
                    <span className="font-semibold text-rose-700">Non-Vegetarian</span>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Description & Packaging Condition
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                placeholder="Mention whether items are packed in commercial trays, foil containers, or insulated boxes."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Allergen Warnings
              </label>
              <input
                type="text"
                value={allergenInformation}
                onChange={(e) => setAllergenInformation(e.target.value)}
                className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                placeholder="e.g. Contains dairy (ghee), peanuts, gluten"
              />
            </div>
          </div>

          {/* Section 2: Quantity & Metrics */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 pb-1 border-b border-slate-100">
              Quantity & Impact Metrics
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Number of Servings *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={numberOfServings}
                  onChange={(e) => setNumberOfServings(Number(e.target.value))}
                  className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Estimated Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={estimatedWeightKg}
                  onChange={(e) => setEstimatedWeightKg(Number(e.target.value))}
                  className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Time Windows */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 pb-1 border-b border-slate-100">
              Safety Timeline & Expiry
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Prepared At *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={preparedAt}
                  onChange={(e) => setPreparedAt(e.target.value)}
                  className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Pickup Ready At *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={pickupStartTime}
                  onChange={(e) => setPickupStartTime(e.target.value)}
                  className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Expires At *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Pickup Location */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 pb-1 border-b border-slate-100">
              Pickup Location
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Pickup Address *
              </label>
              <input
                type="text"
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={latitude}
                  onChange={(e) => setLatitude(Number(e.target.value))}
                  className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={longitude}
                  onChange={(e) => setLongitude(Number(e.target.value))}
                  className="mt-1 block w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Special Pickup Instructions
              </label>
              <input
                type="text"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="mt-1 block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none"
                placeholder="e.g. Knock on loading gate door, ask for chef Rahul"
              />
            </div>
          </div>

          {/* Section 5: Photo Upload */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 pb-1 border-b border-slate-100">
              Food Photo (Optional)
            </h3>

            <div className="flex items-center gap-4">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Food Preview"
                  className="w-24 h-24 object-cover rounded-xl border border-slate-300 shrink-0"
                />
              )}
              <label className="flex-1 cursor-pointer border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-4 text-center transition bg-slate-50/50">
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <span className="text-xs font-semibold text-emerald-700">Choose photo</span>
                <span className="text-xs text-slate-400 block mt-0.5">JPG, PNG, WebP up to 10MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Section 6: Mandatory 2-Point Human Hygiene Checklist */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAF7] border border-emerald-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#245B38]">
              <ShieldCheck className="w-4 h-4 text-[#F05A0A]" />
              Mandatory Human Food Safety Verification
            </div>
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={sealChecked}
                onChange={(e) => {
                  setSealChecked(e.target.checked);
                  if (e.target.checked && tempAllergenChecked) setActiveFormStep(2);
                }}
                className="mt-0.5 rounded border-slate-300 text-[#245B38] focus:ring-[#245B38]"
              />
              <span>
                I confirm all food containers are freshly packed with intact tamper-evident seals and free from contamination.
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={tempAllergenChecked}
                onChange={(e) => {
                  setTempAllergenChecked(e.target.checked);
                  if (e.target.checked && sealChecked) setActiveFormStep(2);
                }}
                className="mt-0.5 rounded border-slate-300 text-[#245B38] focus:ring-[#245B38]"
              />
              <span>
                I have physically verified holding temperature (&gt;60°C hot / &lt;5°C chilled) and declared major allergens above.
              </span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Link
              to="/donor/dashboard"
              className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || !sealChecked || !tempAllergenChecked}
              className="px-6 py-2.5 bg-[#245B38] hover:bg-[#183D29] text-white rounded-xl text-sm font-semibold shadow-md disabled:opacity-50 transition flex items-center gap-2"
            >
              {loading ? (
                'Posting Food...'
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  Publish Surplus Donation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
