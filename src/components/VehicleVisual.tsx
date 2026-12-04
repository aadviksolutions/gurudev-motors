'use client';
import Image from 'next/image';
import { Bike, Zap } from 'lucide-react';
import { useState } from 'react';
import {
  ShowroomVehicle,
  categoryLabel,
} from '@/lib/showroom';

export default function VehicleVisual({
  vehicle,
  imageUrl,
  priority = false,
}: {
  vehicle: ShowroomVehicle;
  imageUrl?: string;
  priority?: boolean;
}) {
  const isElectric = categoryLabel(vehicle) === 'Electric';
  const Icon = isElectric ? Zap : Bike;
  const [failedSource, setFailedSource] = useState('');
  const firstGalleryImage =
    Array.isArray(vehicle.images) && vehicle.images.length > 0
      ? typeof vehicle.images[0] === 'string'
        ? vehicle.images[0]
        : vehicle.images[0]?.url
      : undefined;
  const source = imageUrl || vehicle.imageUrl || firstGalleryImage;
  const shouldBypassOptimizer =
    Boolean(source) &&
    (source!.startsWith('data:') ||
      source!.startsWith('/uploads/') ||
      source!.startsWith('http'));
  if (source && failedSource !== source)
    return (
      <Image
        src={source}
        alt={vehicle.brand + ' ' + vehicle.model}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
        className={'vehicle-photo' + (source.startsWith('/images/vehicles/') ? ' vehicle-cutout' : '')}
        priority={priority}
        unoptimized={shouldBypassOptimizer}
        onError={() => setFailedSource(source)}
      />
    );
  return (
    <div
      className={
        'vehicle-placeholder ' +
        (isElectric ? 'electric-placeholder' : '')
      }
      aria-label={vehicle.brand + ' ' + vehicle.model + ' image placeholder'}
    >
      <span className="placeholder-brand">{vehicle.brand}</span>
      <Icon strokeWidth={1.15} aria-hidden="true" />
      <span className="placeholder-type">
        {vehicle.vehicleType || 'Two-wheeler'}
      </span>
    </div>
  );
}
