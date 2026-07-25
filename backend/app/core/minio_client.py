"""
Client MinIO (stockage objet compatible S3) pour les vidéos, documents et
images de cours.

Pourquoi MinIO plutôt que le disque local ?
- Les vidéos ne transitent plus par le process FastAPI ni à l'upload, ni au
  téléchargement : le backend génère une URL pré-signée et c'est MinIO qui
  sert les octets directement au navigateur, avec support natif des
  requêtes Range (indispensable pour le seek vidéo).
- Résultat concret : beaucoup moins de RAM et de CPU consommés par le
  backend pour les gros fichiers, et le serveur applicatif reste stable
  même avec beaucoup de lectures vidéo simultanées.

Deux clients sont exposés :
- get_minio_client() : utilisé par le backend pour parler à MinIO
  (upload, suppression, administration des buckets). Utilise
  MINIO_ENDPOINT, qui peut être une adresse interne au réseau docker
  (ex: "minio:9000").
- get_minio_public_client() : utilisé UNIQUEMENT pour générer des URLs
  (pré-signées ou publiques). Utilise MINIO_PUBLIC_ENDPOINT, l'adresse que
  le NAVIGATEUR doit pouvoir joindre (ex: "localhost:9000" ou un nom de
  domaine public). Générer une URL pré-signée ne nécessite pas de se
  connecter réellement à MinIO (c'est juste une signature cryptographique),
  donc ce second client n'a pas besoin d'être joignable depuis le backend.
"""
import json
from functools import lru_cache

from minio import Minio
from minio.error import S3Error

from app.core.config import settings


@lru_cache
def get_minio_client() -> Minio:
    return Minio(
        settings.MINIO_ENDPOINT,
        access_key=settings.MINIO_ACCESS_KEY,
        secret_key=settings.MINIO_SECRET_KEY,
        secure=settings.MINIO_SECURE,
    )


@lru_cache
def get_minio_public_client() -> Minio:
    endpoint = settings.MINIO_PUBLIC_ENDPOINT or settings.MINIO_ENDPOINT
    return Minio(
        endpoint,
        access_key=settings.MINIO_ACCESS_KEY,
        secret_key=settings.MINIO_SECRET_KEY,
        secure=settings.MINIO_SECURE,
    )


def ensure_buckets_exist() -> None:
    """
    Crée les buckets s'ils n'existent pas encore (idempotent).
    Appelé une fois au démarrage de l'application (voir app/main.py).
    """
    client = get_minio_client()
    for bucket in (settings.MINIO_BUCKET_PUBLIC, settings.MINIO_BUCKET_PRIVATE):
        try:
            if not client.bucket_exists(bucket):
                client.make_bucket(bucket)
        except S3Error as exc:
            raise RuntimeError(
                f"Impossible d'initialiser le bucket MinIO '{bucket}' : {exc}"
            ) from exc

    _set_public_read_policy(client, settings.MINIO_BUCKET_PUBLIC)


def _set_public_read_policy(client: Minio, bucket: str) -> None:
    """
    Autorise la lecture anonyme sur le bucket public (images de couverture),
    l'équivalent de l'ancien mount StaticFiles mais servi par MinIO.

    Le bucket privé, lui, ne reçoit aucune policy publique : seules des
    URLs pré-signées, générées par le backend après vérification des droits
    (enseignant propriétaire / étudiant inscrit), permettent d'y accéder.
    """
    policy = {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Effect": "Allow",
                "Principal": {"AWS": ["*"]},
                "Action": ["s3:GetObject"],
                "Resource": [f"arn:aws:s3:::{bucket}/*"],
            }
        ],
    }
    client.set_bucket_policy(bucket, json.dumps(policy))
