
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, addDoc, updateDoc } from 'firebase/firestore';
import type { Category, Product, Sale, Store, Supplier, Transfer } from '@/lib/types';


function useCollection<T extends { id: string }>(path: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const collRef = collection(db, path);
    const unsubscribe = onSnapshot(collRef, (snapshot) => {
      const collectionData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];
      setData(collectionData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching collection: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [path]);

  const addData = async (newItem: Omit<T, 'id'>): Promise<void> => {
    try {
      await addDoc(collection(db, path), newItem);
    } catch (error) {
      console.error("Error adding document: ", error);
      throw error; // Re-throw the error to be caught by the caller
    }
  };
  
  const updateData = async (id: string, updatedItem: Partial<Omit<T, 'id'>>): Promise<void> => {
    const docRef = doc(db, path, id);
    try {
      await updateDoc(docRef, updatedItem);
    } catch (error) {
        console.error("Error updating document: ", error);
        throw error;
    }
  };

  const deleteData = async (id: string): Promise<void> => {
    const docRef = doc(db, path, id);
    try {
        await deleteDoc(docRef);
    } catch(error) {
        console.error("Error deleting document: ", error);
        throw error;
    }
  };

  return { data, loading, addData, updateData, deleteData };
}

export const useCategories = () => useCollection<Category>('categories');
export const useSuppliers = () => useCollection<Supplier>('suppliers');
export const useStores = () => useCollection<Store>('stores');
export const useProducts = () => useCollection<Product>('products');
export const useSales = () => useCollection<Sale>('sales');
export const useTransfers = () => useCollection<Transfer>('transfers');
