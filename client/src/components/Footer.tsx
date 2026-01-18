import { Link } from "wouter";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img 
                src="/bba-services-logo.png" 
                alt="BBA Services" 
                className="h-10 w-auto bg-white rounded-lg px-3 py-2 border-2 border-slate-200 shadow-md"
              />
            </div>
            <p className="text-sm text-slate-400">
              Professional tax preparation, bookkeeping, and business intelligence services for individuals and businesses.
            </p>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white text-lg">Contact Us</h3>
            <div className="space-y-3">
              <a 
                href="tel:+1234567890" 
                className="flex items-center gap-2 text-sm hover:text-[#5BA3D0] transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>(123) 456-7890</span>
              </a>
              <a 
                href="mailto:info@bbaservices.com" 
                className="flex items-center gap-2 text-sm hover:text-[#5BA3D0] transition-colors"
              >
                <Mail className="h-4 w-4" />
                <span>info@bbaservices.com</span>
              </a>
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>123 Business Ave<br />Suite 100<br />City, ST 12345</span>
              </div>
            </div>
          </div>

          {/* Business Hours */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white text-lg">Business Hours</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-slate-200">Monday - Friday</p>
                  <p className="text-slate-400">9:00 AM - 6:00 PM</p>
                </div>
              </div>
              <div className="ml-6">
                <p className="font-medium text-slate-200">Saturday</p>
                <p className="text-slate-400">10:00 AM - 2:00 PM</p>
              </div>
              <div className="ml-6">
                <p className="font-medium text-slate-200">Sunday</p>
                <p className="text-slate-400">Closed</p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white text-lg">Quick Links</h3>
            <nav className="flex flex-col gap-2 text-sm">
              <Link href="/dashboard" className="hover:text-[#5BA3D0] transition-colors">
                Dashboard
              </Link>
              <Link href="/clients" className="hover:text-[#5BA3D0] transition-colors">
                Clients
              </Link>
              <Link href="/documents" className="hover:text-[#5BA3D0] transition-colors">
                Documents
              </Link>
              <Link href="/returns" className="hover:text-[#5BA3D0] transition-colors">
                Tax Returns
              </Link>
              <Link href="/insights" className="hover:text-[#5BA3D0] transition-colors">
                Insights
              </Link>
              <Link href="/reports" className="hover:text-[#5BA3D0] transition-colors">
                Reports
              </Link>
            </nav>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} BBA Services. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#5BA3D0] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#5BA3D0] transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-[#5BA3D0] transition-colors">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
