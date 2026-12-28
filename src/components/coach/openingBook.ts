"use client";

import { useEffect, useState } from "react";
import { unpackBook, type Book } from "@/core/openings/book";

let loading: Promise<Book> | null = null;

/** A base de aberturas é grande, então só chega quando alguém vai usar. */
export function loadBook() {
  loading ??= fetch("/openings.json")
    .then((response) => {
      if (!response.ok) throw new Error("A base de aberturas não chegou.");
      return response.json();
    })
    .then(unpackBook)
    .catch((error) => {
      loading = null;
      throw error;
    });
  return loading;
}

/** A base, ou null enquanto não chega. Só pede quando `wanted`. */
export function useBook(wanted: boolean): Book | null {
  const [book, setBook] = useState<Book | null>(null);
  useEffect(() => {
    if (!wanted) return;
    let alive = true;
    loadBook().then(
      (loaded) => alive && setBook(loaded),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [wanted]);
  return book;
}
