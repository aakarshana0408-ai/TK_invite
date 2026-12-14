"""A source-pixel matte for the opening scene, preserving its composition."""
import cv2
import numpy as np
from PIL import Image

def prepare_scene(source):
    # Trim empty paper only. All leaf tips, feet, flowers and the plinth remain.
    y0,y1=905,1585
    original=np.array(Image.open(source).convert('RGB'))
    rgb=original[y0:y1].copy();h,w=rgb.shape[:2]
    yy,xx=np.mgrid[y0:y1,0:w]

    def silhouette(points,pad=3,soft=1):
        mask=np.zeros((h,w),np.uint8)
        points=np.array([(x,y-y0)for x,y in points],np.int32)
        cv2.fillPoly(mask,[points],255)
        if pad:mask=cv2.dilate(mask,np.ones((pad*2+1,pad*2+1),np.uint8))
        return cv2.GaussianBlur(mask,(0,0),soft).astype(float)/255

    # Colour-key only the outer foliage. Light temple carvings, skin, silk,
    # feathers, flowers and the elephant are protected by whole subject mattes.
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(float)
    green=np.clip((hsv[:,:,1]-60)/25,0,1)
    green*=np.clip((hsv[:,:,0]-16)/4,0,1)*np.clip((100-hsv[:,:,0])/10,0,1)
    leaf_region=silhouette([(0,905),(105,905),(185,1010),(190,1160),(218,1218),(0,1240)],0,4)
    leaf_region=np.maximum(leaf_region,silhouette([(935,940),(830,940),(772,1035),(727,1155),(750,1245),(935,1320)],0,4))
    alpha=green*leaf_region

    subjects=[
      # Temple, with every carved tier kept together.
      [(0,1240),(22,1237),(27,1200),(30,1189),(29,1153),(48,1138),(61,1126),(73,1137),(94,1130),(103,1126),(115,1115),(129,1115),(139,1128),(154,1135),(170,1125),(183,1125),(191,1140),(195,1180),(203,1202),(219,1230),(220,1258),(231,1280),(233,1315),(243,1340),(251,1390),(256,1533),(0,1543)],
      # Peacock, including the crest and full tail.
      [(225,1250),(237,1240),(250,1248),(260,1260),(275,1265),(276,1278),(258,1288),(258,1318),(267,1344),(292,1355),(312,1400),(326,1455),(321,1508),(293,1537),(242,1549),(210,1549),(198,1540),(219,1510),(234,1478),(249,1430),(238,1410),(215,1384),(204,1351),(213,1320),(230,1297),(230,1280),(220,1261)],
      # Shiva: hair, shoulders, arms, drapery, legs and feet stay source-faithful.
      [(409,1153),(423,1157),(433,1178),(432,1192),(441,1210),(441,1223),(448,1235),(461,1252),(470,1280),(478,1323),(482,1342),(469,1357),(460,1355),(449,1335),(448,1370),(452,1407),(447,1440),(433,1450),(432,1496),(421,1533),(428,1555),(415,1559),(395,1556),(393,1530),(391,1500),(380,1477),(375,1451),(368,1430),(356,1441),(344,1437),(335,1452),(314,1454),(323,1438),(330,1420),(344,1390),(349,1354),(344,1329),(327,1328),(317,1311),(318,1290),(330,1277),(337,1281),(340,1267),(351,1250),(364,1244),(367,1215),(383,1190),(384,1181),(391,1168)],
      # Trident and its complete slender shaft.
      [(317,1142),(321,1168),(327,1158),(333,1149),(338,1175),(337,1186),(345,1198),(345,1218),(335,1230),(331,1220),(328,1224),(348,1456),(361,1550),(348,1553),(330,1400),(316,1231),(305,1227),(299,1216),(300,1207),(299,1180),(306,1159),(310,1147),(314,1167),(311,1186),(315,1191),(319,1184)],
      # Parvati, including the jasmine braid, joined hand and sari hem.
      [(526,1189),(545,1197),(554,1214),(555,1233),(564,1250),(565,1275),(586,1293),(606,1322),(610,1341),(619,1354),(624,1379),(619,1399),(632,1421),(630,1447),(612,1485),(592,1520),(584,1545),(567,1557),(548,1561),(517,1559),(515,1544),(503,1553),(497,1537),(494,1512),(483,1474),(479,1431),(476,1408),(484,1388),(474,1375),(466,1376),(453,1362),(448,1348),(457,1333),(469,1333),(478,1324),(485,1297),(487,1273),(496,1255),(507,1255),(502,1244),(498,1230),(500,1215),(509,1200)],
      # Elephant, original decorated plinth and the lower right flowers.
      [(935,1284),(893,1280),(843,1290),(813,1294),(790,1283),(773,1283),(746,1283),(727,1297),(715,1312),(700,1342),(697,1368),(685,1380),(669,1382),(667,1395),(687,1402),(705,1400),(707,1423),(715,1460),(715,1492),(723,1507),(744,1509),(748,1504),(839,1504),(863,1510),(887,1517),(700,1517),(699,1563),(854,1567),(906,1578),(935,1569)],
      # Right-side yellow flowers and their stems connect to the banana leaves.
      [(935,1190),(906,1195),(898,1216),(883,1227),(866,1225),(852,1239),(844,1255),(849,1274),(866,1285),(878,1284),(895,1301),(920,1312),(935,1320)],
    ]
    # Fit the nearby empty paper only to distinguish it at the silhouette
    # perimeter. This model is used for alpha, never to generate output RGB.
    samples=[(200,1160),(240,1160),(280,1180),(290,1250),(285,1315),
             (310,1370),(325,1480),(460,1160),(475,1220),(645,1190),
             (650,1300),(650,1400),(650,1500),(750,1270),(680,1450),
             (200,1030),(650,960),(700,1000),(690,1100)]
    def terms(x,y):
        x=x/935;y=(y-905)/680
        return np.stack([np.ones_like(x),x,y,x*x,x*y,y*y],axis=-1)
    sx=np.array([p[0]for p in samples],float);sy=np.array([p[1]for p in samples],float)
    values=np.array([np.median(original[y-3:y+4,x-3:x+4],axis=(0,1))for x,y in samples])
    fit=np.linalg.lstsq(terms(sx,sy),values,rcond=None)[0]
    paper=terms(xx.astype(float),yy.astype(float))@fit
    distance=np.sqrt(np.mean((rgb.astype(float)-paper)**2,axis=-1))
    edge_detail=np.clip((distance-3)/7,0,1)
    for points in subjects:
        subject=silhouette(points)
        core=cv2.erode(np.uint8(subject*255),np.ones((19,19),np.uint8)).astype(float)/255
        alpha=np.maximum(alpha,np.maximum(core,subject*edge_detail))
    # Rescue fine coloured details outside the hand-selected envelopes, such
    # as individual peacock crest feathers and the elephant's anklets. The
    # source below this line contains no invitation lettering.
    detail=np.clip((distance-10)/12,0,1)*np.clip((yy-1138)/8,0,1)
    alpha=np.maximum(alpha,detail)
    # Pale ivory tusks are deliberately retained, not mistaken for paper.
    tusk=silhouette([(741,1373),(735,1374),(720,1384),(707,1392),(691,1395),(679,1394),(675,1389),(671,1391),(676,1397),(690,1401),(708,1399),(726,1388),(743,1380)],1,.6)
    alpha=np.maximum(alpha,tusk)

    # Keep the grounding shadows; dissolve the empty floor into site ivory.
    floor=np.clip((yy-1510)/40,0,1)
    alpha=np.maximum(alpha,floor)
    fade=np.clip((y1-1-yy)/24,0,1)
    alpha*=fade*fade*(3-2*fade)
    return rgb,alpha,(0,y0,w,h)
