import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { addSubject, getSubjects } from "../lib/subjects";
import { AuthContext } from "./AuthContext";

interface Subject {
  id: number;
  name: string;
}

interface SubjectsContextValue {
  subjects: Subject[];
  loading: boolean;
  error: string | null;
  reload: () => void;
  createSubject: (name: string) => Promise<string | null>;
}

export const SubjectsContext = createContext<SubjectsContextValue>({
  subjects: [],
  loading: true,
  error: null,
  reload: () => {},
  createSubject: async () => "Vakken zijn nog niet beschikbaar.",
});

const SubjectsProvider = ({ children }: { children: ReactNode }) => {
  const { session } = useContext(AuthContext);
  const userId = session?.user.id;

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    if (!userId) {
      setSubjects([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadSubjects = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await getSubjects();
        if (cancelled) return;

        if (error) {
          setError(error.message);
        } else {
          if (data !== null) {
            setSubjects(data);
          } else {
            setSubjects([]);
          }
        }
      } catch {
        if (!cancelled) setError("De vakken konden niet worden geladen.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadSubjects();

    return () => {
      cancelled = true;
    };
  }, [userId, trigger]);

  const reload = () => {
    setTrigger((previous) => previous + 1);
  };

  const createSubject = async (name: string) => {
    try {
      const { error } = await addSubject(name);
      if (error) return error.message;

      reload();
      return null;
    } catch {
      return "Het vak kon niet worden opgeslagen.";
    }
  };

  return (
    <SubjectsContext.Provider
      value={{ subjects, loading, error, reload, createSubject }}
    >
      {children}
    </SubjectsContext.Provider>
  );
};
export default SubjectsProvider;
