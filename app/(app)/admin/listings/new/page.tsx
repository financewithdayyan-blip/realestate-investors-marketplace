import ListingForm from '../listing-form';

export default function NewListingPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">New listing</h1>
      <div className="mt-6">
        <ListingForm />
      </div>
    </div>
  );
}
