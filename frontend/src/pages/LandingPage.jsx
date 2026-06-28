import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Users, Tag, ArrowRight, Star, Heart, Check, ShoppingBag, MapPin, Phone, Mail, Sparkles, Layers } from 'lucide-react';

// Subcomponents for cleaner modular structure
function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-blue-50/50 shadow-xs hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group">
      <div className="h-12 w-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-5 group-hover:bg-blue-900 group-hover:text-white transition-all duration-300">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-bold text-blue-950 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function CategoryCard({ name, imageUrl, link, count }) {
  return (
    <Link 
      to={link} 
      className="relative rounded-2xl overflow-hidden aspect-square shadow-xs hover:shadow-lg transition-all duration-300 group block"
    >
      <img 
        src={imageUrl} 
        alt={name} 
        loading="lazy" 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/40 to-transparent flex flex-col justify-end p-5">
        <span className="text-[10px] uppercase font-bold tracking-wider text-orange-400 mb-1">{count} Varieties</span>
        <h3 className="text-lg font-extrabold text-white group-hover:text-orange-400 transition-colors flex items-center justify-between">
          <span>{name}</span>
          <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
        </h3>
      </div>
    </Link>
  );
}

function TestimonialCard({ quote, author, role, rating = 5 }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-blue-50/50 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="flex text-amber-400 mb-4">
          {[...Array(rating)].map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
          ))}
        </div>
        <p className="text-gray-600 italic text-sm leading-relaxed mb-6">"{quote}"</p>
      </div>
      <div className="flex items-center space-x-3 pt-4 border-t border-gray-150">
        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-700 to-emerald-600 flex items-center justify-center text-white text-xs font-bold font-mono">
          {author.charAt(0)}
        </div>
        <div>
          <h4 className="text-sm font-bold text-blue-950">{author}</h4>
          <p className="text-xs text-gray-400">{role}</p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const categories = [
    {
      name: 'Rice & Grains',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
      link: '/shop?category=Rice%20&%20Grains',
      count: '15+'
    },
    {
      name: 'Flours',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80',
      link: '/shop?category=Flours',
      count: '8+'
    },
    {
      name: 'Oils & Ghee',
      imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80',
      link: '/shop?category=Oils%20&%20Ghee',
      count: '12+'
    },
    {
      name: 'Detergents',
      imageUrl: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=400&q=80',
      link: '/shop?category=Detergents',
      count: '10+'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen scroll-smooth">
      {/* 2. Hero Section (Deep Blues & Greens) */}
      <section className="relative overflow-hidden bg-linear-to-br from-blue-950 via-slate-900 to-emerald-950 py-16 lg:py-24 text-white">
        {/* Background Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-800/10 via-transparent to-orange-500/5"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-blue-900/60 border border-blue-700/50 text-blue-200 text-xs font-bold uppercase tracking-wide">
                <Truck className="h-3.5 w-3.5 text-orange-400" />
                <span>Heavy staples delivered right to your kitchen</span>
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                Skip the Heavy Lifting.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-emerald-400">
                  We Deliver Staples.
                </span>
              </h1>
              <p className="text-blue-100/80 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Stock your pantry with bulk rice bags, wheat flour, cooking oils, dals, and laundry detergents. Wholesale pricing with direct doorstep delivery so you avoid joint strains and backaches.
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                <Link 
                  to="/shop" 
                  className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all text-center flex items-center justify-center space-x-2"
                >
                  <ShoppingBag className="h-5 w-5" />
                  <span>Shop Essentials</span>
                </Link>
                <a 
                  href="#features" 
                  className="px-8 py-4 bg-blue-900/30 border border-blue-700/50 hover:bg-blue-900/50 text-white rounded-xl font-bold hover:shadow-md transform hover:-translate-y-0.5 transition-all text-center"
                >
                  Our Delivery Promise
                </a>
              </div>
              
              <div className="pt-6 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 border-t border-blue-800/30">
                <div>
                  <p className="text-2xl font-black text-orange-400">₹0</p>
                  <p className="text-[10px] text-blue-200/60 font-bold uppercase">Lifting Needed</p>
                </div>
                <div className="border-x border-blue-850 px-4">
                  <p className="text-2xl font-black text-emerald-400">5-20kg</p>
                  <p className="text-[10px] text-blue-200/60 font-bold uppercase">Staple Bulk Packs</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-amber-300">5% OFF</p>
                  <p className="text-[10px] text-blue-200/60 font-bold uppercase">On 2+ Bulk Items</p>
                </div>
              </div>
            </div>
            
            {/* Right Image */}
            <div className="lg:col-span-6 relative">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-emerald-500 to-orange-500 opacity-20 blur-2xl"></div>
              <div className="relative bg-blue-900/30 p-2 rounded-3xl border border-blue-800/50 shadow-2xl overflow-hidden aspect-4/3 sm:aspect-video lg:aspect-square">
                <img 
                  src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80" 
                  alt="Grocery staples and grains delivery" 
                  className="w-full h-full object-cover rounded-2xl opacity-90" 
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Bulk Savings Banner */}
      <section className="bg-orange-500 text-white py-4 relative z-20 shadow-sm overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-center md:text-left">
            <Sparkles className="h-5 w-5 animate-pulse text-amber-200 shrink-0 hidden sm:inline" />
            <p className="font-extrabold text-sm sm:text-base">
              Super Saver Bulk Offer: Order 2 or more units of any eligible bulk items (5kg/5L+) and get an automatic 5% discount at checkout!
            </p>
          </div>
          <Link 
            to="/shop" 
            className="bg-white text-orange-600 px-5 py-2 rounded-lg font-bold text-xs hover:bg-orange-50 transition-colors shrink-0 uppercase tracking-wider"
          >
            Start Saving
          </Link>
        </div>
      </section>

      {/* 3. Features / Why Choose Us */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              Hassle-Free Deliveries
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-blue-950 tracking-tight">
              Designed For Heavy Household Staples
            </h2>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
              Carrying large bags of rice, heavy oil tins, and massive detergent packs up the stairs is painful. We pack, transport, and deliver right to your door.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={Truck} 
              title="Zero Customer Lifting" 
              description="Our delivery staff handles the weight directly. Whether it is 10kg, 25kg, or 50kg, we bring it directly into your kitchen entryway."
            />
            <FeatureCard 
              icon={Tag} 
              title="Wholesale Bulk Pricing" 
              description="Save significantly by ordering weekly or monthly staples in bulk bags. We skip retail middlemen to ensure cheap family-friendly costs."
            />
            <FeatureCard 
              icon={ShieldCheck} 
              title="Hygiene Sealed & Checked" 
              description="Heavy-duty food bags and containers are kept under safe storage, ensuring absolute protection against pests and leakages."
            />
            <FeatureCard 
              icon={Users} 
              title="Family-to-Family Service" 
              description="Serving local residential neighborhoods with highly personal attention. Every order is verified manually by our founders."
            />
          </div>
        </div>
      </section>

      {/* 4. Product Categories Preview */}
      <section className="py-20 bg-blue-50/50 border-y border-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16">
            <div className="space-y-4 max-w-2xl">
              <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                Staples Catalog
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-blue-950 tracking-tight">
                Stock Up Your Pantry Staples
              </h2>
            </div>
            <Link 
              to="/shop" 
              className="mt-4 sm:mt-0 inline-flex items-center space-x-2 text-emerald-700 hover:text-emerald-800 font-extrabold text-sm transition-colors group"
            >
              <span>Explore All Products</span>
              <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, idx) => (
              <CategoryCard 
                key={idx}
                name={cat.name} 
                imageUrl={cat.imageUrl} 
                link={cat.link}
                count={cat.count}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <span className="text-xs uppercase font-extrabold tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              Simple Logistics
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-blue-950 tracking-tight">
              Pantry Staged In Three Easy Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="text-center space-y-4 flex flex-col items-center relative z-10">
              <div className="h-16 w-16 rounded-full bg-blue-950 text-white font-extrabold text-xl flex items-center justify-center shadow-md relative">
                <span>01</span>
                <span className="absolute inset-0 rounded-full border-4 border-blue-900 animate-ping opacity-30"></span>
              </div>
              <h3 className="text-lg font-bold text-blue-950 pt-2">Add Heavy Items</h3>
              <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
                Choose from our range of bulk grain sacks, cooking oil tins, and laundry detergents online.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center space-y-4 flex flex-col items-center relative z-10">
              <div className="h-16 w-16 rounded-full bg-orange-500 text-white font-extrabold text-xl flex items-center justify-center shadow-md relative">
                <span>02</span>
              </div>
              <h3 className="text-lg font-bold text-blue-950 pt-2">We Pack Securely</h3>
              <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
                Our staff packages flour sacks and liquids using reinforced crates to avoid tears and spills.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center space-y-4 flex flex-col items-center relative z-10">
              <div className="h-16 w-16 rounded-full bg-emerald-700 text-white font-extrabold text-xl flex items-center justify-center shadow-md relative">
                <span>03</span>
              </div>
              <h3 className="text-lg font-bold text-blue-950 pt-2">Zero-Lifting Door Delivery</h3>
              <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
                We bring everything straight up to your home entryway, taking care of all physical transit.
              </p>
            </div>

            {/* Connector Lines (Desktop only) */}
            <div className="hidden md:block absolute top-8 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-blue-200 via-orange-200 to-emerald-200 z-0"></div>
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="py-20 bg-blue-50/30 border-y border-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              Trust & Reviews
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-blue-950 tracking-tight">
              Loved By Neighborhood Families
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <TestimonialCard 
              quote="No more back pain carrying 10kg bags of Aashirvaad Atta and 5-litre oil tins up to the fourth floor! The delivery driver brought it right into our kitchen. Highly recommended!"
              author="Sunita Hegde"
              role="HSR Layout, Bengaluru"
            />
            <TestimonialCard 
              quote="Saves us a trip to wholesale cash-and-carry markets. We order our monthly supply of basmati rice, laundry liquids, and spices. Clean packaging and friendly service."
              author="Venkatesh Prasad"
              role="Indiranagar, Bengaluru"
            />
            <TestimonialCard 
              quote="The bulk discount is very helpful! Ordering monthly detergents, floor cleaners, and dals saved us around 10% compared to local supermarket bills."
              author="Meera Nair"
              role="Whitefield, Bengaluru"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
