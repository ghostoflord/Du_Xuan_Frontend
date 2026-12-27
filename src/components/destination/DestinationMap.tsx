import { useEffect, useRef } from 'react'
import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import 'leaflet/dist/leaflet.css'
import './destination-map.css'

const DefaultIcon = L.icon({
	iconUrl: markerIcon,
	iconRetinaUrl: markerIcon2x,
	shadowUrl: markerShadow,
	iconSize: [25, 41],
	iconAnchor: [12, 41],
})

type DestinationMapProps = {
	latitude: number
	longitude: number
	label: string
}

export function DestinationMap({ latitude, longitude, label }: DestinationMapProps) {
	const containerRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!containerRef.current) {
			return
		}
		const map = L.map(containerRef.current).setView([latitude, longitude], 14)
		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution: '&copy; OpenStreetMap',
		}).addTo(map)
		L.marker([latitude, longitude], { icon: DefaultIcon }).addTo(map).bindPopup(label)
		window.setTimeout(() => map.invalidateSize(), 0)
		return () => {
			map.remove()
		}
	}, [latitude, longitude, label])

	return <div ref={containerRef} className="dx-destination-map" />
}
