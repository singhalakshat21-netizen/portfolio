"use client";
import { useParams } from "next/navigation";
import CollectionManager from "../../../components/CollectionManager";
import { collections } from "../../../../../lib/schema.js";

export default function ContentPage() {
  const { collection } = useParams();
  if (!collections[collection] || collection === "projects") return <p className="form-error">Unknown content type.</p>;
  return <CollectionManager name={collection} />;
}
