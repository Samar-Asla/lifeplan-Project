import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import * as FileSystem from "expo-file-system/legacy";
import { supabase } from "./supabase";

export const getDocumentExtension = (mimeType: string) => {
  switch (mimeType) {
    case "application/pdf":
      return "pdf";
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    default:
      throw new Error("Dit bestandstype wordt niet ondersteund.");
  }
};
export const uploadDocument = async (
  name: string,
  localUri: string,
  category: string = "Overig",
  mimeType: string = "application/pdf",
) => {
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError) {
    throw new Error(authError.message);
  }

  if (!authData.user) {
    throw new Error("Log eerst in.");
  }

  const userId = authData.user.id;
  const extension = getDocumentExtension(mimeType);
  const filePath = `${userId}/${Date.now()}.${extension}`;

  const localFile = new File(localUri);
  const contents = await localFile.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, contents, {
      contentType: mimeType,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data, error } = await supabase
    .from("documents")
    .insert({
      name: name,
      category: category,
      file_path: filePath,
      user_id: userId,
    })
    .select()
    .single();

  if (error) {
    const { error: cleanupError } = await supabase.storage
      .from("documents")
      .remove([filePath]);

    if (cleanupError) {
      throw new Error(
        `${error.message}. Het geüploade bestand kon ook niet worden opgeruimd.`,
      );
    }

    throw new Error(error.message);
  }

  return data;
};

export const getDocuments = () => {
  return supabase
    .from("documents")
    .select("id, name, category, file_path, created_at, task_id")
    .order("created_at", { ascending: false });
};

export const downloadDocumentForOffline = async (id: string) => {
  const { data: document, error } = await supabase
    .from("documents")
    .select("name, file_path")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const { data: link, error: linkError } = await supabase.storage
    .from("documents")
    .createSignedUrl(document.file_path, 300);

  if (linkError) {
    throw new Error(linkError.message);
  }

  const folder = new Directory(Paths.document, "LifePlan", "documenten");

  folder.create({
    intermediates: true,
    idempotent: true,
  });
  const extension = document.file_path.split(".").pop();

  if (!extension) {
    throw new Error("Het bestandstype kon niet worden bepaald.");
  }

  const savedFile = new File(folder, `document-${id}.${extension}`);

  const result = await FileSystem.downloadAsync(link.signedUrl, savedFile.uri);

  if (result.status !== 200) {
    throw new Error("Het document kon niet worden gedownload.");
  }

  const localDocument = {
    name: document.name,
    uri: savedFile.uri,
  };

  await AsyncStorage.setItem(
    `document-local-${id}`,
    JSON.stringify(localDocument),
  );

  return localDocument;
};

export const deleteDocument = async (id: string) => {
  const { data: document, error: documentError } = await supabase
    .from("documents")
    .select("file_path")
    .eq("id", id)
    .single();

  if (documentError) {
    throw new Error(documentError.message);
  }

  // Verwijder het PDF-bestand uit Storage.
  const { error: storageError } = await supabase.storage
    .from("documents")
    .remove([document.file_path]);

  if (storageError) {
    throw new Error(storageError.message);
  }

  // Verwijder de gegevens uit de tabel.
  const { error: deleteError } = await supabase
    .from("documents")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (deleteError) {
    throw new Error(
      "Het bestand is uit Storage verwijderd, maar de documentgegevens konden niet worden verwijderd. Probeer opnieuw.",
    );
  }
};

export const linkDocumentToTask = (
  documentId: string,
  taskId: number | null,
) => {
  return supabase
    .from("documents")
    .update({ task_id: taskId })
    .eq("id", documentId)
    .select("id, task_id")
    .single();
};