use serde::Serialize;
use std::{fs, path::Path, time::UNIX_EPOCH};

#[derive(Debug, Serialize)]
#[serde(rename_all = "lowercase")]
enum EntryType {
    File,
    Folder,
    Other,
}

#[derive(Debug, Serialize)]
pub struct DirectoryEntry {
    name: String,
    entry_type: EntryType,
    size: Option<u64>,
    modified: Option<u64>,
}

#[tauri::command]
pub fn list_directory(path: String) -> Result<Vec<DirectoryEntry>, String> {
    let mut entries = Vec::new();

    for item in fs::read_dir(Path::new(&path)).map_err(|e| e.to_string())? {
        let item = item.map_err(|e| e.to_string())?;
        let file_type = item.file_type().map_err(|e| e.to_string())?;

        let entry_type = if file_type.is_dir() {
            EntryType::Folder
        } else if file_type.is_file() {
            EntryType::File
        } else {
            EntryType::Other
        };

        let metadata = item.metadata().ok();
        let size = if matches!(entry_type, EntryType::File) {
            metadata.as_ref().map(|m| m.len())
        } else {
            None
        };
        let modified = metadata
            .and_then(|m| m.modified().ok())
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_secs());

        entries.push(DirectoryEntry {
            name: item.file_name().to_string_lossy().into_owned(),
            entry_type,
            size,
            modified,
        });
    }

    Ok(entries)
}
