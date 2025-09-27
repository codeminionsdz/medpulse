import { PaymentUpload } from '../payment-upload';

export default function PaymentUploadExample() {
  return (
    <div className="p-4">
      <PaymentUpload
        subscriptionName="All Years Access"
        amount="$199"
        onUpload={(file) => console.log('Uploaded file:', file.name)}
        onCancel={() => console.log('Upload cancelled')}
        isUploading={false}
      />
    </div>
  );
}