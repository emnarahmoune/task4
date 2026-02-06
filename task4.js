function randomDelay(min, max) {
  return min + Math.random() * (max - min);
}

function fetchUserP(userId) {
  return new Promise((resolve, reject) => {
    const delay = randomDelay(300, 1000);
    setTimeout(() => {
      if (Math.random() < 0.15) {
        reject(new Error("Utilisateur non trouvé"));
      } else {
        resolve({
          id: userId,
          name: "User " + userId,
          avatar: "avatar" + userId + ".jpg"
        });
      }
    }, delay);
  });
}

function fetchFriendsP(userId) {
  return new Promise((resolve, reject) => {
    const delay = randomDelay(400, 1200);
    setTimeout(() => {
      if (Math.random() < 0.10) {
        reject(new Error("Liste d'amis indisponible"));
      } else {
        resolve([userId + 10, userId + 20, userId + 30]);
      }
    }, delay);
  });
}

function fetchRecentActivityP(userId) {
  return new Promise((resolve, reject) => {
    const delay = randomDelay(200, 800);
    setTimeout(() => {
      if (Math.random() < 0.20) {
        reject(new Error("Flux d'activité en panne"));
      } else {
        resolve({
          userId,
          lastLogin: "2025-12-20",
          actions: ["a aimé un post", "a commenté", "a partagé"]
        });
      }
    }, delay);
  });
}


async function loadUserDashboard(userId) {
  console.log(`\n=== Utilisateur ${userId} ===`);

  let status = "echec"; 

  try {
    const user = await fetchUserP(userId);
    console.log(`Tableau de bord prêt pour User${userId} :`);
    console.log(`- Nom : ${user.name}`);

    const [friendsResult, activityResult] = await Promise.allSettled([
      fetchFriendsP(userId),
      fetchRecentActivityP(userId)
    ]);

    let friendsOk = false;
    let activityOk = false;

    if (friendsResult.status === "fulfilled") {
      const friends = friendsResult.value;
      console.log(`- Amis : ${friends.length} chargés`);
      friendsOk = true;
    } else {
      console.log(
        `Attention : Impossible de charger les amis pour User${userId}`
      );
      console.log(`Raison : ${friendsResult.reason.message}`);
    }

    // Activité
    if (activityResult.status === "fulfilled") {
      const activity = activityResult.value;
      console.log(
        `- Actions récentes : ${activity.actions.length} chargées`
      );
      activityOk = true;
    } else {
      console.log(
        `Attention : Impossible de charger l'activité pour User${userId}`
      );
      console.log(`Raison : ${activityResult.reason.message}`);
    }

    if (friendsOk && activityOk) {
      status = "complet";
    } else {
      status = "partiel";
    }
  } catch (err) {
    console.log(
      `Échec du chargement de l'utilisateur ${userId} : Utilisateur non trouvé`
    );
    status = "echec";
  } finally {
    console.log(
      `Traitement de l'utilisateur ${userId} terminé (succès ou partiel)`
    );
  }

  return status; 
}


async function main() {
  const userIds = [1, 2, 3];

  const results = await Promise.all(
    userIds.map((id) => loadUserDashboard(id))
  );

  let complet = 0;
  let partiel = 0;
  let echec = 0;

  results.forEach((status) => {
    if (status === "complet") complet++;
    else if (status === "partiel") partiel++;
    else echec++;
  });

  console.log("\nTous les tableaux de bord ont été traités.");
  console.log(
    `Récapitulatif : ${complet} complètement chargés, ${partiel} partiellement, ${echec} en échec total.`
  );
}



main().catch(() =>
  console.log("Certains utilisateurs ont complètement échoué")
);
